# backend/app/services/game_engine.py
import random
import re
import json
from typing import List, Dict, Any, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlalchemy import select

from app.models.book import Passage
from app.models.game import GameRound
from app.services.ai_hint_service import AIHintService

class GameEngine:
    """Core game logic for creating and managing word puzzles"""
    
    def __init__(self):
        self.ai_hint_service = AIHintService()

    
    async def create_game_round(
        self, 
        db: AsyncSession, 
        difficulty: int, 
        user_id: int = None
    ) -> Dict[str, Any]:
        """Create a new game round with blanks and choices"""
        
        # Get random usable passage for difficulty
        passage = await self._get_random_passage(db, difficulty)
        if not passage:
            raise ValueError(f"No passages available for difficulty {difficulty}")
        
        # Generate blanks and word choices
        game_data = await self._generate_word_puzzle(db, passage)
        
        return {
            'passage_id': passage.id,
            'book_title': passage.book.title,
            'book_author': passage.book.author,
            'book_year': passage.book.year,
            'difficulty': difficulty,
            **game_data
        }
    
    async def _get_random_passage(self, db: AsyncSession, difficulty: int) -> Passage:
        """Get a random usable passage for the given difficulty"""
        query = select(Passage).options(selectinload(Passage.book)).where(
            Passage.difficulty_level == difficulty,
            Passage.is_usable == True
        )
        result = await db.execute(query)
        passages = result.scalars().all()
        
        return random.choice(passages) if passages else None
    
    async def _generate_word_puzzle(
        self, 
        db: AsyncSession, 
        passage: Passage
    ) -> Dict[str, Any]:
        """Generate word puzzle with blanks and choices"""
        
        words = passage.text.split()
        
        # Find suitable words for blanking
        suitable_words = self._find_suitable_words(words)
        
        blanks_per_round = 2 + passage.difficulty_level
        if len(suitable_words) < blanks_per_round:
            raise ValueError("Not enough suitable words for blanking")
        
        # Select words to blank
        selected_words = random.sample(suitable_words, blanks_per_round)
        selected_words.sort(key=lambda item: item['position'])
        expected_words = [word['word'] for word in selected_words]
        
        # Create blanked text
        blanked_text = self._create_blanked_text(passage.text, selected_words)
        
        # Generate decoy words
        decoy_words = await self._generate_decoy_words(db, expected_words, passage.difficulty_level)
        
        # Combine and shuffle all word choices
        all_choices = expected_words + decoy_words
        random.shuffle(all_choices)
        
        return {
            'blanked_text': blanked_text,
            'expected_words': expected_words,
            'word_choices': all_choices,
            'total_blanks': len(expected_words)
        }
    
    def _find_suitable_words(self, words: List[str]) -> List[Dict[str, Any]]:
        """Find words suitable for blanking"""
        suitable = []
        
        for i, word in enumerate(words):
            clean_word = re.sub(r'[^\w]', '', word)
            
            # Word selection criteria
            if (len(clean_word) >= 4 and  # Minimum length
                clean_word.isalpha() and  # Only letters
                (clean_word.islower() or clean_word.istitle())):  # Proper capitalization
                
                suitable.append({
                    'word': clean_word.upper(),
                    'position': i,
                    'original': word
                })
        
        return suitable
    
    def _create_blanked_text(self, text: str, selected_words: List[Dict[str, Any]]) -> str:
        """Create text with selected words replaced by numbered blanks"""
        words = text.split()
        
        # Sort by position in reverse order to maintain indices
        selected_words.sort(key=lambda x: x['position'], reverse=True)
        
        for i, word_info in enumerate(selected_words):
            # Replace with numbered blank
            blank_number = len(selected_words) - i
            words[word_info['position']] = f"_____({blank_number})"
        
        return ' '.join(words)
    
    async def _generate_decoy_words(
        self, 
        db: AsyncSession, 
        expected_words: List[str], 
        difficulty: int
    ) -> List[str]:
        """Generate decoy words from other passages of similar difficulty"""
        
        # Get words from other passages at similar difficulty
        query = select(Passage).options(selectinload(Passage.book)).where(
            Passage.difficulty_level.in_([difficulty - 1, difficulty, difficulty + 1]),
            Passage.is_usable == True
        ).limit(10)
        
        result = await db.execute(query)
        passages = result.scalars().all()
        
        decoy_candidates = []
        for passage in passages:
            words = passage.text.split()
            suitable_words = self._find_suitable_words(words)
            decoy_candidates.extend([w['word'] for w in suitable_words])
        
        # Remove expected words and duplicates
        decoy_candidates = list(set(decoy_candidates) - set(expected_words))
        
        # Select decoys of similar length to expected words
        decoys = []
        for expected_word in expected_words:
            similar_length_decoys = [
                word for word in decoy_candidates 
                if abs(len(word) - len(expected_word)) <= 2
            ]
            if similar_length_decoys:
                choice = random.choice(similar_length_decoys)
                decoys.append(choice)
                decoy_candidates.remove(choice)
        
        # Fill remaining slots with random decoys
        while len(decoys) < len(expected_words) and decoy_candidates:
            word = random.choice(decoy_candidates)
            if word not in decoys:
                decoys.append(word)
                decoy_candidates.remove(word)
        
        return decoys[:len(expected_words)]  # Match number of expected words