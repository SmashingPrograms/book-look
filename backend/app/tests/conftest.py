# backend/app/tests/conftest.py
import pytest
import asyncio
from typing import AsyncGenerator, Generator
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.core.database import get_db, Base
from app.core.security import get_password_hash
from app.models.user import User
from app.models.book import Book, Passage
from app.models.game import GameSession, GameRound

# Test database URL
TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

@pytest.fixture(scope="session")
def event_loop() -> Generator:
    """Create an instance of the default event loop for the test session."""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()

@pytest.fixture
async def test_db() -> AsyncGenerator[AsyncSession, None]:
    """Create a test database session"""
    engine = create_async_engine(
        TEST_DATABASE_URL,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async_session = async_sessionmaker(engine, expire_on_commit=False)
    
    async with async_session() as session:
        yield session
    
    await engine.dispose()

@pytest.fixture
async def client(test_db: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    """Create a test client with database dependency override"""
    
    async def override_get_db():
        yield test_db
    
    app.dependency_overrides[get_db] = override_get_db
    
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        yield client
    
    app.dependency_overrides.clear()

@pytest.fixture
async def test_user(test_db: AsyncSession) -> User:
    """Create a test user"""
    user = User(
        username="testuser",
        email="test@example.com",
        hashed_password=get_password_hash("testpassword"),
        total_points=100,
        games_played=5
    )
    test_db.add(user)
    await test_db.commit()
    await test_db.refresh(user)
    return user

@pytest.fixture
async def admin_user(test_db: AsyncSession) -> User:
    """Create an admin user"""
    user = User(
        username="admin",
        email="admin@example.com",
        hashed_password=get_password_hash("adminpassword"),
        is_admin=True,
        total_points=500,
        games_played=20
    )
    test_db.add(user)
    await test_db.commit()
    await test_db.refresh(user)
    return user

@pytest.fixture
async def test_book(test_db: AsyncSession) -> Book:
    """Create a test book"""
    book = Book(
        title="Test Book",
        author="Test Author",
        year=1850,
        genre="Fiction",
        gutenberg_url="https://example.com/book.html",
        simple_title="test-book",
        start_marker="Chapter 1",
        end_marker="The End",
        processing_status="completed",
        word_count=1000,
        reading_level=8.5
    )
    test_db.add(book)
    await test_db.commit()
    await test_db.refresh(book)
    return book

@pytest.fixture
async def test_passages(test_db: AsyncSession, test_book: Book) -> list[Passage]:
    """Create test passages for different difficulty levels"""
    passages = []
    for difficulty in range(1, 6):
        passage = Passage(
            book_id=test_book.id,
            text=f"This is a test passage for difficulty {difficulty}. " * 10,
            difficulty_level=difficulty,
            passage_order=difficulty,
            word_count=50 + difficulty * 10,
            complexity_score=difficulty * 0.2,
            grammar_score=difficulty * 0.15,
            is_usable=True
        )
        test_db.add(passage)
        passages.append(passage)
    
    await test_db.commit()
    for passage in passages:
        await test_db.refresh(passage)
    
    return passages

@pytest.fixture
async def auth_headers(client: AsyncClient, test_user: User) -> dict:
    """Get authentication headers for test user"""
    response = await client.post(
        "/api/auth/login",
        data={"username": test_user.username, "password": "testpassword"}
    )
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

@pytest.fixture
async def admin_auth_headers(client: AsyncClient, admin_user: User) -> dict:
    """Get authentication headers for admin user"""
    response = await client.post(
        "/api/auth/login",
        data={"username": admin_user.username, "password": "adminpassword"}
    )
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}