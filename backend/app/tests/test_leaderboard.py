# backend/app/tests/test_leaderboard.py
import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.models.leaderboard import LeaderboardEntry

class TestLeaderboard:
    """Test leaderboard functionality"""
    
    async def test_get_leaderboard(self, client: AsyncClient, test_user: User):
        """Test getting leaderboard"""
        response = await client.get("/api/leaderboard/")
        
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
    
    async def test_get_personal_stats(self, client: AsyncClient, auth_headers: dict, test_user: User):
        """Test getting personal leaderboard stats"""
        response = await client.get("/api/leaderboard/personal", headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert "rank" in data
        assert "total_points" in data
        assert "percentile" in data
        assert data["total_points"] == test_user.total_points
    
    async def test_update_leaderboard(self, client: AsyncClient, test_db: AsyncSession, test_user: User):
        """Test updating leaderboard rankings"""
        # Create a leaderboard entry
        entry = LeaderboardEntry(
            user_id=test_user.id,
            username=test_user.username,
            total_points=test_user.total_points,
            games_played=test_user.games_played,
            average_score=test_user.total_points / max(test_user.games_played, 1)
        )
        test_db.add(entry)
        await test_db.commit()
        
        response = await client.post("/api/leaderboard/update")
        
        assert response.status_code == 200
        assert "updated successfully" in response.json()["message"]