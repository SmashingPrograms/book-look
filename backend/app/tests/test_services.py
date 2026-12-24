# backend/app/tests/test_services.py
import pytest
from sqlalchemy.ext.asyncio import AsyncSession

from app.services.difficulty_analyzer import DifficultyAnalyzer
from app.services.game_engine import GameEngine
from app.services.user_service import create_user, get_user_by_username, authenticate_user

class TestServices:
    """Test service layer functionality"""
    
    def test_difficulty_analyzer_vocabulary(self):
        """Test vocabulary complexity analysis"""
        analyzer = DifficultyAnalyzer()
        
        # Easy words
        easy_words = ["the", "cat", "sat", "on", "mat"]
        easy_score = analyzer.calculate_vocabulary_complexity(easy_words)
        
        # Hard words
        hard_words = ["perspicacious", "obfuscation", "quintessential", "ubiquitous"]
        hard_score = analyzer.calculate_vocabulary_complexity(hard_words)
        
        assert hard_score > easy_score
        assert 0 <= easy_score <= 1
        assert 0 <= hard_score <= 1
    
    def test_difficulty_analyzer_grammar(self):
        """Test grammar complexity analysis"""
        analyzer = DifficultyAnalyzer()
        
        # Simple sentence
        simple_text = "The cat sat on the mat."
        simple_score = analyzer.calculate_grammar_complexity(simple_text)
        
        # Complex sentence
        complex_text = "The perspicacious feline, having deliberated extensively, positioned itself upon the intricately woven textile surface; moreover, it remained there, contemplating the philosophical implications of its choice."
        complex_score = analyzer.calculate_grammar_complexity(complex_text)
        
        assert complex_score > simple_score
        assert 0 <= simple_score <= 1
        assert 0 <= complex_score <= 1
    
    async def test_user_service_create_user(self, test_db: AsyncSession):
        """Test user creation service"""
        user = await create_user(
            test_db,
            username="servicetest",
            email="servicetest@example.com",
            password="testpassword"
        )
        
        assert user.username == "servicetest"
        assert user.email == "servicetest@example.com"
        assert user.hashed_password != "testpassword"  # Should be hashed
        assert not user.is_admin