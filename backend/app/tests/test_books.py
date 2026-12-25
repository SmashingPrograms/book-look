# backend/app/tests/test_books.py
import pytest
from httpx import AsyncClient
from unittest.mock import AsyncMock
from app.api.books import book_processor
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.book import Book

class TestBooks:
    """Test book management endpoints"""
    
    async def test_get_books(self, client: AsyncClient, test_book: Book):
        """Test getting list of books"""
        response = await client.get("/api/books/")
        
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 1
        assert data[0]["title"] == test_book.title
        assert data[0]["author"] == test_book.author
    
    async def test_get_book_by_id(self, client: AsyncClient, test_book: Book):
        """Test getting specific book"""
        response = await client.get(f"/api/books/{test_book.id}")
        
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == test_book.id
        assert data["title"] == test_book.title
        assert data["processing_status"] == "completed"
    
    async def test_get_nonexistent_book(self, client: AsyncClient):
        """Test getting book that doesn't exist"""
        response = await client.get("/api/books/999")
        
        assert response.status_code == 404
        assert "not found" in response.json()["detail"]
    
    async def test_create_book_admin(self, client: AsyncClient, admin_auth_headers: dict, monkeypatch, tmp_path):
        """Test creating book as admin"""
        monkeypatch.setattr(book_processor, "books_dir", tmp_path)
        monkeypatch.setattr(book_processor, "_download_gutenberg_text", AsyncMock(return_value="Beginning " + "The reader found a curious little passage. " * 80 + "End"))
        book_data = {
            "title": "New Test Book",
            "author": "New Author",
            "year": 1900,
            "genre": "Drama",
            "gutenberg_url": "https://example.com/newbook.html",
            "start_marker": "Beginning",
            "end_marker": "End"
        }
        
        response = await client.post(
            "/api/books/",
            json=book_data,
            headers=admin_auth_headers
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["title"] == book_data["title"]
        assert data["processing_status"] == "pending"
    
    async def test_create_book_non_admin(self, client: AsyncClient, auth_headers: dict):
        """Test creating book as non-admin user"""
        book_data = {
            "title": "Unauthorized Book",
            "author": "Test Author",
            "year": 1900,
            "genre": "Fiction",
            "gutenberg_url": "https://example.com/book.html",
            "start_marker": "Start",
            "end_marker": "End"
        }
        
        response = await client.post(
            "/api/books/",
            json=book_data,
            headers=auth_headers
        )
        
        assert response.status_code == 403
        assert "Not enough permissions" in response.json()["detail"]
    
    async def test_delete_book_admin(self, client: AsyncClient, admin_auth_headers: dict, test_book: Book):
        """Test deleting book as admin"""
        response = await client.delete(
            f"/api/books/{test_book.id}",
            headers=admin_auth_headers
        )
        
        assert response.status_code == 200
        assert "deleted successfully" in response.json()["message"]
        
        # Verify book is deleted
        get_response = await client.get(f"/api/books/{test_book.id}")
        assert get_response.status_code == 404
    
    async def test_get_book_passages(self, client: AsyncClient, test_book: Book, test_passages):
        """Test getting passages for a book"""
        response = await client.get(f"/api/books/{test_book.id}/passages")
        
        assert response.status_code == 200
        data = response.json()
        assert len(data) == len(test_passages)
        
        # Test filtering by difficulty
        response = await client.get(f"/api/books/{test_book.id}/passages?difficulty=3")
        data = response.json()
        assert len(data) == 1
        assert data[0]["difficulty_level"] == 3