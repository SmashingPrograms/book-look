# backend/app/tests/test_games.py
import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.book import Book, Passage

class TestGames:
    """Test game functionality"""
    
    async def test_start_game(self, client: AsyncClient, auth_headers: dict, test_passages):
        """Test starting a new game"""
        game_data = {
            "difficulty": 3,
            "session_type": "single"
        }
        
        response = await client.post(
            "/api/games/start",
            json=game_data,
            headers=auth_headers
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["difficulty"] == 3
        assert "round_id" in data
        assert "blanked_text" in data
        assert "word_choices" in data
        assert len(data["word_choices"]) > 0
    
    async def test_start_game_invalid_difficulty(self, client: AsyncClient, auth_headers: dict):
        """Test starting game with invalid difficulty"""
        game_data = {
            "difficulty": 15,  # Invalid difficulty
            "session_type": "single"
        }
        
        response = await client.post(
            "/api/games/start",
            json=game_data,
            headers=auth_headers
        )
        
        assert response.status_code == 400
        assert "between 1 and 9" in response.json()["detail"]
    
    async def test_submit_word_correct(self, client: AsyncClient, auth_headers: dict, test_passages):
        """Test submitting correct word"""
        # Start game first
        start_response = await client.post(
            "/api/games/start",
            json={"difficulty": 1, "session_type": "single"},
            headers=auth_headers
        )
        round_data = start_response.json()
        
        # This is a simplified test - in reality, we'd need to parse the expected words
        submission_data = {
            "round_id": round_data["round_id"],
            "blank_position": 0,
            "submitted_word": "TEST"  # Would need to be actual expected word
        }
        
        response = await client.post(
            "/api/games/submit-word",
            json=submission_data,
            headers=auth_headers
        )
        
        assert response.status_code == 200
        data = response.json()
        assert "correct" in data
        assert "score_change" in data
    
    async def test_get_hint_grammar(self, client: AsyncClient, auth_headers: dict, test_passages):
        """Test getting grammar hint"""
        # Start game first
        start_response = await client.post(
            "/api/games/start",
            json={"difficulty": 2, "session_type": "single"},
            headers=auth_headers
        )
        round_data = start_response.json()
        
        hint_data = {
            "round_id": round_data["round_id"],
            "word_position": 0,
            "hint_type": "grammar"
        }
        
        response = await client.post(
            "/api/games/hint",
            json=hint_data,
            headers=auth_headers
        )
        
        assert response.status_code == 200
        data = response.json()
        assert "hint_text" in data
        assert data["point_cost"] == 5
        assert data["hint_type"] == "grammar"
    
    async def test_get_hint_invalid_type(self, client: AsyncClient, auth_headers: dict, test_passages):
        """Test getting hint with invalid type"""
        # Start game first
        start_response = await client.post(
            "/api/games/start",
            json={"difficulty": 2, "session_type": "single"},
            headers=auth_headers
        )
        round_data = start_response.json()
        
        hint_data = {
            "round_id": round_data["round_id"],
            "word_position": 0,
            "hint_type": "invalid_type"
        }
        
        response = await client.post(
            "/api/games/hint",
            json=hint_data,
            headers=auth_headers
        )
        
        assert response.status_code == 400
        assert "Invalid hint type" in response.json()["detail"]
    
    async def test_complete_round(self, client: AsyncClient, auth_headers: dict, test_passages):
        """Test completing a game round"""
        # Start game first
        start_response = await client.post(
            "/api/games/start",
            json={"difficulty": 1, "session_type": "single"},
            headers=auth_headers
        )
        round_data = start_response.json()
        
        response = await client.post(
            f"/api/games/complete-round?round_id={round_data['round_id']}",
            headers=auth_headers
        )
        
        assert response.status_code == 200
        data = response.json()
        assert "final_score" in data
        assert "correct_answers" in data
        assert "total_blanks" in data
        assert data["final_score"] >= 0