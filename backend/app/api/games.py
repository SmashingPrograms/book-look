# backend/app/api/games.py
import json
from sqlalchemy import select, func, update
from app.models.game import Hint
from app.models.book import Passage
from app.models.leaderboard import LeaderboardEntry
from app.api.leaderboard import update_leaderboard
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.game import GameSession, GameRound
from app.services.game_engine import GameEngine
from app.services.ai_hint_service import AIHintService
from app.services.websocket_manager import manager
from app.services.user_service import update_user_score

router = APIRouter()
game_engine = GameEngine()
ai_hint_service = AIHintService()

class GameStartRequest(BaseModel):
    difficulty: int
    session_type: str = "single"  # single, multiplayer, race

class GameRoundResponse(BaseModel):
    round_id: int
    session_id: int
    passage_id: int
    book_title: str
    book_author: str
    book_year: int
    difficulty: int
    blanked_text: str
    word_choices: List[str]
    total_blanks: int

class WordSubmission(BaseModel):
    round_id: int
    blank_position: int
    submitted_word: str

class HintRequest(BaseModel):
    round_id: int
    word_position: int
    hint_type: str  # grammar, pattern, context, ai_definition

class HintResponse(BaseModel):
    hint_text: str
    point_cost: int
    hint_type: str

@router.post("/start", response_model=GameRoundResponse)
async def start_game(
    game_request: GameStartRequest,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Start a new game session"""
    
    # Validate difficulty
    if not 1 <= game_request.difficulty <= 9:
        raise HTTPException(status_code=400, detail="Difficulty must be between 1 and 9")
    
    try:
        # Create game session
        session = GameSession(
            user_id=current_user.id,
            session_type=game_request.session_type,
            difficulty_level=game_request.difficulty
        )
        db.add(session)
        await db.flush()
        
        # Create first game round
        game_data = await game_engine.create_game_round(
            db, game_request.difficulty, current_user.id
        )
        
        # Create game round record
        round_record = GameRound(
            session_id=session.id,
            passage_id=game_data['passage_id'],
            blanked_text=game_data['blanked_text'],
            expected_words=json.dumps(game_data['expected_words']),  # JSON string
            decoy_words=json.dumps([w for w in game_data['word_choices'] if w not in game_data['expected_words']]),
            total_blanks=game_data['total_blanks']
        )
        db.add(round_record)
        await db.commit()
        await db.refresh(round_record)
        
        # Notify WebSocket connections
        background_tasks.add_task(
            manager.broadcast_admin_alert,
            {
                "type": "game_started",
                "user": current_user.username,
                "difficulty": game_request.difficulty
            }
        )
        
        return GameRoundResponse(
            round_id=round_record.id,
            session_id=session.id,
            passage_id=game_data['passage_id'],
            book_title=game_data['book_title'],
            book_author=game_data['book_author'],
            book_year=game_data['book_year'],
            difficulty=game_request.difficulty,
            blanked_text=game_data['blanked_text'],
            word_choices=game_data['word_choices'],
            total_blanks=game_data['total_blanks']
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create game: {str(e)}")

@router.post("/submit-word")
async def submit_word(
    submission: WordSubmission,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Submit a word for a blank position"""
    
    # Get game round
    query = select(GameRound).join(GameSession).where(GameSession.user_id == current_user.id).where(GameRound.id == submission.round_id)
    result = await db.execute(query)
    round_record = result.scalar_one_or_none()
    
    if not round_record:
        raise HTTPException(status_code=404, detail="Game round not found")
    
    if round_record.completed:
        raise HTTPException(409, "Round already completed")

    # Parse expected words
    import json
    expected_words = json.loads(round_record.expected_words)
    
    # Check if submission is correct
    if 0 <= submission.blank_position < len(expected_words):
        expected_word = expected_words[submission.blank_position]
        is_correct = submission.submitted_word.upper() == expected_word.upper()
        
        # Update round record
        user_answers = json.loads(round_record.user_answers) if round_record.user_answers else {}
        if user_answers.get(str(submission.blank_position), {}).get("correct"):
            return {"correct": True, "score_change": 0}
        user_answers[str(submission.blank_position)] = {
            "submitted": submission.submitted_word,
            "expected": expected_word,
            "correct": is_correct
        }
        round_record.user_answers = json.dumps(user_answers)
        
        round_record.round_score += 10 if is_correct else -2
        if is_correct:
            round_record.correct_answers += 1
        
        await db.commit()
        
        # Broadcast to WebSocket if multiplayer
        background_tasks.add_task(
            manager.broadcast_to_room,
            f"session_{round_record.session_id}",
            {
                "type": "word_placed",
                "user": current_user.username,
                "word": submission.submitted_word,
                "position": submission.blank_position,
                "correct": is_correct
            }
        )
        
        return {
            "correct": is_correct,
            "expected_word": expected_word if not is_correct else None,
            "score_change": 10 if is_correct else -2
        }
    
    else:
        raise HTTPException(status_code=400, detail="Invalid blank position")

@router.post("/hint", response_model=HintResponse)
async def get_hint(
    hint_request: HintRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a hint for a specific word"""
    
    # Get game round and passage
    from sqlalchemy.orm import selectinload
    query = select(GameRound).join(GameSession).where(GameSession.user_id == current_user.id).options(
        selectinload(GameRound.passage).selectinload(Passage.book)
    ).where(GameRound.id == hint_request.round_id)
    result = await db.execute(query)
    round_record = result.scalar_one_or_none()
    
    if not round_record:
        raise HTTPException(status_code=404, detail="Game round not found")
    
    if round_record.completed:
        raise HTTPException(409, "Round already completed")

    # Parse expected words
    import json
    expected_words = json.loads(round_record.expected_words)
    
    if hint_request.word_position < 0 or hint_request.word_position >= len(expected_words):
        raise HTTPException(status_code=400, detail="Invalid word position")
    
    target_word = expected_words[hint_request.word_position]
    passage = round_record.passage
    
    # Determine point cost based on hint type
    point_costs = {
        "grammar": 5,
        "pattern": 8,
        "context": 10,
        "ai_definition": 15
    }
    
    point_cost = point_costs.get(hint_request.hint_type, 10)
    
    # Generate hint based on type
    if hint_request.hint_type == "grammar":
        hint_text = _generate_grammar_hint(target_word)
    elif hint_request.hint_type == "pattern":
        hint_text = _generate_pattern_hint(target_word)
    elif hint_request.hint_type == "context":
        hint_text = f"This word often appears in {passage.book.year}s literature."
    elif hint_request.hint_type == "ai_definition":
        hint_text = await ai_hint_service.generate_hint(
            target_word,
            round_record.blanked_text,
            passage.book.title,
            passage.book.year,
            "definition"
        )
    else:
        raise HTTPException(status_code=400, detail="Invalid hint type")
    
    # Record hint usage
    from app.models.game import Hint
    hint_record = Hint(
        round_id=hint_request.round_id,
        word=target_word,
        hint_type=hint_request.hint_type,
        hint_text=hint_text,
        point_cost=point_cost
    )
    db.add(hint_record)
    await db.commit()
    
    return HintResponse(
        hint_text=hint_text,
        point_cost=point_cost,
        hint_type=hint_request.hint_type
    )

def _generate_grammar_hint(word: str) -> str:
    """Generate basic grammar hint"""
    if word.endswith('ING'):
        return "This word ends in '-ing' and describes an ongoing action."
    elif word.endswith('ED'):
        return "This word ends in '-ed' and describes a past action."
    elif word.endswith('LY'):
        return "This adverb ends in '-ly' and describes how something is done."
    elif len(word) > 6:
        return f"This {len(word)}-letter word is likely a noun or adjective."
    else:
        return f"This {len(word)}-letter word fits grammatically in this context."

def _generate_pattern_hint(word: str) -> str:
    """Generate pattern hint showing word structure"""
    pattern = ""
    for i, char in enumerate(word):
        if i == 0 or i == len(word) - 1:
            pattern += char
        elif i == len(word) // 2:
            pattern += char
        else:
            pattern += "_"
    
    return f"Word pattern: {pattern} ({len(word)} letters)"

@router.post("/complete-round")
async def complete_round(
    round_id: int,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Complete a game round and calculate score"""
    
    query = select(GameRound).join(GameSession).where(GameSession.user_id == current_user.id).where(GameRound.id == round_id)
    result = await db.execute(query)
    round_record = result.scalar_one_or_none()
    
    if not round_record:
        raise HTTPException(status_code=404, detail="Game round not found")
    
    if round_record.completed:
        return {"final_score": round_record.round_score}
    # Calculate score
    base_score = round_record.round_score
    hint_penalty = 0
    
    # Get hints used for this round
    hints_query = select(Hint).where(Hint.round_id == round_id)
    hints_result = await db.execute(hints_query)
    hints_used = hints_result.scalars().all()
    hint_penalty = sum(hint.point_cost for hint in hints_used)
    
    final_score = max(0, base_score - hint_penalty)
    
    # Update round record
    claimed = await db.execute(
        update(GameRound).where(GameRound.id == round_id, GameRound.completed == False)
        .values(round_score=final_score, completed=True, completed_at=func.now())
    )
    if not claimed.rowcount:
        await db.refresh(round_record)
        return {"final_score": round_record.round_score}

    await db.execute(
        update(GameSession).where(GameSession.id == round_record.session_id)
        .values(total_score=final_score, rounds_completed=1, status="completed", completed_at=func.now())
    )
    
    # Update user's total score
    user = await update_user_score(db, current_user.id, final_score)
    entry = await db.scalar(select(LeaderboardEntry).where(LeaderboardEntry.user_id == user.id))
    if entry is None:
        entry = LeaderboardEntry(user_id=user.id, username=user.username)
        db.add(entry)
    entry.total_points = user.total_points
    entry.games_played = user.games_played
    entry.average_score = user.total_points / user.games_played
    entry.highest_single_game = max(entry.highest_single_game or 0, final_score)
    await update_leaderboard(background_tasks, db)
    
    # Broadcast completion
    background_tasks.add_task(
        manager.broadcast_to_room,
        f"session_{round_record.session_id}",
        {
            "type": "game_completed",
            "user": current_user.username,
            "score": final_score,
            "correct_answers": round_record.correct_answers,
            "total_blanks": round_record.total_blanks
        }
    )
    
    return {
        "final_score": final_score,
        "correct_answers": round_record.correct_answers,
        "total_blanks": round_record.total_blanks,
        "hints_used": len(hints_used),
        "hint_penalty": hint_penalty
    }