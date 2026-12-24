# backend/app/tests/test_admin.py
import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User

class TestAdmin:
    """Test admin functionality"""
    
    async def test_get_admin_stats(self, client: AsyncClient, admin_auth_headers: dict, test_user: User, test_book):
        """Test getting admin statistics"""
        response = await client.get("/api/admin/stats", headers=admin_auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert "total_users" in data
        assert "total_books" in data
        assert "total_passages" in data
        assert data["total_users"] >= 1
        assert data["total_books"] >= 1
    
    async def test_get_admin_stats_non_admin(self, client: AsyncClient, auth_headers: dict):
        """Test getting admin stats as non-admin"""
        response = await client.get("/api/admin/stats", headers=auth_headers)
        
        assert response.status_code == 403
        assert "Not enough permissions" in response.json()["detail"]
    
    async def test_get_all_users(self, client: AsyncClient, admin_auth_headers: dict, test_user: User):
        """Test getting all users for management"""
        response = await client.get("/api/admin/users", headers=admin_auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 1
        
        user_found = False
        for user in data:
            if user["username"] == test_user.username:
                user_found = True
                assert user["email"] == test_user.email
                assert user["total_points"] == test_user.total_points
                break
        
        assert user_found
    
    async def test_toggle_admin_status(self, client: AsyncClient, admin_auth_headers: dict, test_user: User):
        """Test toggling user admin status"""
        response = await client.patch(
            f"/api/admin/users/{test_user.id}/admin",
            headers=admin_auth_headers
        )
        
        assert response.status_code == 200
        assert "Admin status updated" in response.json()["message"]
    
    async def test_toggle_user_active(self, client: AsyncClient, admin_auth_headers: dict, test_user: User):
        """Test toggling user active status"""
        response = await client.patch(
            f"/api/admin/users/{test_user.id}/active",
            headers=admin_auth_headers
        )
        
        assert response.status_code == 200
        assert "Active status updated" in response.json()["message"]
    
    async def test_get_analytics(self, client: AsyncClient, admin_auth_headers: dict):
        """Test getting analytics data"""
        response = await client.get("/api/admin/analytics/daily-games", headers=admin_auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        
        response = await client.get("/api/admin/analytics/difficulty-distribution", headers=admin_auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)