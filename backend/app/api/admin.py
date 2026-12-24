# backend/app/api/admin.py
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from pydantic import BaseModel
from datetime import datetime, timedelta

from app.core.database import get_db
from app.core.security import get_current_admin_user
from app.models.user import User
from app.models.book import Book, Passage
from app.models.game import GameSession, GameRound
from app.models.leaderboard import LeaderboardEntry

router = APIRouter()

class AdminStats(BaseModel):
    total_users: int
    total_books: int
    total_passages: int
    total_games: int
    active_users_today: int
    processing_books: int

class UserManagement(BaseModel):
    id: int
    username: str
    email: str
    is_admin: bool
    is_active: bool
    total_points: int
    games_played: int
    created_at: datetime

@router.get("/stats", response_model=AdminStats)
async def get_admin_stats(
    current_user: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db)
):
    """Get admin dashboard statistics"""
    
    # Count users
    users_query = select(func.count(User.id))
    users_result = await db.execute(users_query)
    total_users = users_result.scalar()
    
    # Count books
    books_query = select(func.count(Book.id))
    books_result = await db.execute(books_query)
    total_books = books_result.scalar()
    
    # Count passages
    passages_query = select(func.count(Passage.id))
    passages_result = await db.execute(passages_query)
    total_passages = passages_result.scalar()
    
    # Count games
    games_query = select(func.count(GameSession.id))
    games_result = await db.execute(games_query)
    total_games = games_result.scalar()
    
    # Active users today
    today = datetime.now().date()
    active_query = select(func.count(GameSession.user_id.distinct())).where(
        func.date(GameSession.started_at) == today
    )
    active_result = await db.execute(active_query)
    active_users_today = active_result.scalar()
    
    # Processing books
    processing_query = select(func.count(Book.id)).where(
        Book.processing_status == "processing"
    )
    processing_result = await db.execute(processing_query)
    processing_books = processing_result.scalar()
    
    return AdminStats(
        total_users=total_users,
        total_books=total_books,
        total_passages=total_passages,
        total_games=total_games,
        active_users_today=active_users_today,
        processing_books=processing_books
    )

@router.get("/users", response_model=List[UserManagement])
async def get_all_users(
    current_user: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db)
):
    """Get all users for management"""
    query = select(User).order_by(User.created_at.desc())
    result = await db.execute(query)
    users = result.scalars().all()
    
    return [
        UserManagement(
            id=user.id,
            username=user.username,
            email=user.email,
            is_admin=user.is_admin,
            is_active=user.is_active,
            total_points=user.total_points,
            games_played=user.games_played,
            created_at=user.created_at
        )
        for user in users
    ]

@router.patch("/users/{user_id}/admin")
async def toggle_admin_status(
    user_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db)
):
    """Toggle admin status for a user"""
    query = select(User).where(User.id == user_id)
    result = await db.execute(query)
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.is_admin = not user.is_admin
    await db.commit()
    
    return {"message": f"Admin status updated for {user.username}"}

@router.patch("/users/{user_id}/active")
async def toggle_user_active(
    user_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db)
):
    """Toggle active status for a user"""
    query = select(User).where(User.id == user_id)
    result = await db.execute(query)
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.is_active = not user.is_active
    await db.commit()
    
    return {"message": f"Active status updated for {user.username}"}

@router.get("/analytics/daily-games")
async def get_daily_games_analytics(
    days: int = 7,
    current_user: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db)
):
    """Get daily games analytics"""
    end_date = datetime.now().date()
    start_date = end_date - timedelta(days=days)
    
    query = select(
        func.date(GameSession.started_at).label('date'),
        func.count(GameSession.id).label('games_count')
    ).where(
        func.date(GameSession.started_at) >= start_date
    ).group_by(func.date(GameSession.started_at))
    
    result = await db.execute(query)
    data = result.all()
    
    return [{"date": str(row.date), "games": row.games_count} for row in data]

@router.get("/analytics/difficulty-distribution")
async def get_difficulty_distribution(
    current_user: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db)
):
    """Get difficulty level distribution"""
    query = select(
        GameSession.difficulty_level,
        func.count(GameSession.id).label('count')
    ).group_by(GameSession.difficulty_level)
    
    result = await db.execute(query)
    data = result.all()
    
    return [{"difficulty": row.difficulty_level, "count": row.count} for row in data]