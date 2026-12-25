# backend/app/api/leaderboard.py
from app.core.security import get_current_user
from typing import List
from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from pydantic import BaseModel

from app.core.database import get_db
from app.models.user import User
from app.models.leaderboard import LeaderboardEntry
from app.services.websocket_manager import manager

router = APIRouter()

class LeaderboardResponse(BaseModel):
    rank: int
    username: str
    total_points: int
    games_played: int
    average_score: float
    highest_single_game: int
    current_streak: int

class PersonalStats(BaseModel):
    rank: int
    total_points: int
    games_played: int
    average_score: float
    percentile: float

@router.get("/", response_model=List[LeaderboardResponse])
async def get_leaderboard(
    limit: int = 50,
    db: AsyncSession = Depends(get_db)
):
    """Get current leaderboard"""
    query = select(LeaderboardEntry).order_by(
        LeaderboardEntry.total_points.desc()
    ).limit(limit)
    
    result = await db.execute(query)
    entries = result.scalars().all()
    
    return [
        LeaderboardResponse(
            rank=entry.rank_position,
            username=entry.username,
            total_points=entry.total_points,
            games_played=entry.games_played,
            average_score=entry.average_score,
            highest_single_game=entry.highest_single_game,
            current_streak=entry.current_streak
        )
        for entry in entries
    ]

@router.get("/personal", response_model=PersonalStats)
async def get_personal_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get personal leaderboard statistics"""
    query = select(LeaderboardEntry).where(
        LeaderboardEntry.user_id == current_user.id
    )
    result = await db.execute(query)
    entry = result.scalar_one_or_none()
    
    if not entry:
        # Create entry if doesn't exist
        entry = LeaderboardEntry(
            user_id=current_user.id,
            username=current_user.username,
            total_points=current_user.total_points,
            games_played=current_user.games_played,
            average_score=current_user.total_points / max(current_user.games_played, 1)
        )
        db.add(entry)
        await db.commit()
        await db.refresh(entry)
    
    # Calculate percentile
    total_players_query = select(func.count(LeaderboardEntry.id))
    total_result = await db.execute(total_players_query)
    total_players = total_result.scalar()
    
    better_players_query = select(func.count(LeaderboardEntry.id)).where(
        LeaderboardEntry.total_points > entry.total_points
    )
    better_result = await db.execute(better_players_query)
    better_players = better_result.scalar()
    
    percentile = ((total_players - better_players) / total_players * 100) if total_players > 0 else 0
    
    return PersonalStats(
        rank=entry.rank_position,
        total_points=entry.total_points,
        games_played=entry.games_played,
        average_score=entry.average_score,
        percentile=percentile
    )

@router.post("/update")
async def update_leaderboard(
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    """Update leaderboard rankings (called after games)"""
    
    # Recalculate all rankings
    query = select(LeaderboardEntry).order_by(LeaderboardEntry.total_points.desc())
    result = await db.execute(query)
    entries = result.scalars().all()
    
    for i, entry in enumerate(entries, 1):
        entry.rank_position = i
    
    await db.commit()
    
    # Broadcast updated leaderboard
    leaderboard_data = [
        {
            "rank": entry.rank_position,
            "username": entry.username,
            "total_points": entry.total_points,
            "games_played": entry.games_played,
            "average_score": entry.average_score,
            "current_streak": entry.current_streak,
            "highest_single_game": entry.highest_single_game
        }
        for entry in entries[:10]  # Top 10
    ]
    
    background_tasks.add_task(
        manager.broadcast_leaderboard_update,
        {"top_players": leaderboard_data}
    )
    
    return {"message": "Leaderboard updated successfully"}