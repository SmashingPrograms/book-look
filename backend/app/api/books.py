# backend/app/api/books.py
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel

from app.core.database import get_db
from app.core.security import get_current_admin_user
from app.models.book import Book, Passage
from app.models.user import User
from app.services.book_processor import BookProcessor

router = APIRouter()
book_processor = BookProcessor()

class BookCreate(BaseModel):
    title: str
    author: str
    year: int
    genre: str
    gutenberg_url: str
    start_marker: str
    end_marker: str

class BookResponse(BaseModel):
    id: int
    title: str
    author: str
    year: int
    genre: str | None
    simple_title: str | None
    processing_status: str
    word_count: int
    reading_level: float
    passages_count: int = 0

class PassageResponse(BaseModel):
    id: int
    text: str
    difficulty_level: int
    word_count: int
    complexity_score: float
    is_usable: bool

@router.get("/", response_model=List[BookResponse])
async def get_books(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db)
):
    """Get all books with pagination"""
    query = select(Book).offset(skip).limit(limit)
    result = await db.execute(query)
    books = result.scalars().all()
    
    # Get passage counts for each book
    book_responses = []
    for book in books:
        passages_query = select(Passage).where(Passage.book_id == book.id)
        passages_result = await db.execute(passages_query)
        passages_count = len(passages_result.scalars().all())
        
        book_responses.append(BookResponse(
            id=book.id,
            title=book.title,
            author=book.author,
            year=book.year,
            genre=book.genre,
            simple_title=book.simple_title,
            processing_status=book.processing_status,
            word_count=book.word_count,
            reading_level=book.reading_level,
            passages_count=passages_count
        ))
    
    return book_responses

@router.get("/{book_id}", response_model=BookResponse)
async def get_book(book_id: int, db: AsyncSession = Depends(get_db)):
    """Get a specific book"""
    query = select(Book).where(Book.id == book_id)
    result = await db.execute(query)
    book = result.scalar_one_or_none()
    
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    # Get passage count
    passages_query = select(Passage).where(Passage.book_id == book.id)
    passages_result = await db.execute(passages_query)
    passages_count = len(passages_result.scalars().all())
    
    return BookResponse(
        id=book.id,
        title=book.title,
        author=book.author,
        year=book.year,
        genre=book.genre,
        simple_title=book.simple_title,
        processing_status=book.processing_status,
        word_count=book.word_count,
        reading_level=book.reading_level,
        passages_count=passages_count
    )

@router.post("/", response_model=BookResponse)
async def create_book(
    book_data: BookCreate,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new book (admin only)"""
    
    # Generate simple title
    simple_title = book_data.title.lower()
    simple_title = simple_title.replace(' ', '-').replace(':', '').replace(',', '')
    simple_title = ''.join(c for c in simple_title if c.isalnum() or c == '-')
    
    # Create book record
    book = Book(
        title=book_data.title,
        author=book_data.author,
        year=book_data.year,
        genre=book_data.genre,
        gutenberg_url=book_data.gutenberg_url,
        simple_title=simple_title,
        start_marker=book_data.start_marker,
        end_marker=book_data.end_marker,
        processing_status="pending"
    )
    
    db.add(book)
    await db.commit()
    await db.refresh(book)
    
    # Process book in background
    background_tasks.add_task(book_processor.process_book, db, book)
    
    return BookResponse(
        id=book.id,
        title=book.title,
        author=book.author,
        year=book.year,
        genre=book.genre,
        simple_title=book.simple_title,
        processing_status=book.processing_status,
        word_count=book.word_count,
        reading_level=book.reading_level,
        passages_count=0
    )

@router.delete("/{book_id}")
async def delete_book(
    book_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete a book and all its passages (admin only)"""
    query = select(Book).where(Book.id == book_id)
    result = await db.execute(query)
    book = result.scalar_one_or_none()
    
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    # Delete associated file
    import os
    if book.file_path and os.path.exists(book.file_path):
        os.remove(book.file_path)
    
    # Delete book (cascades to passages)
    await db.delete(book)
    await db.commit()
    
    return {"message": "Book deleted successfully"}

@router.get("/{book_id}/passages", response_model=List[PassageResponse])
async def get_book_passages(
    book_id: int,
    difficulty: Optional[int] = None,
    db: AsyncSession = Depends(get_db)
):
    """Get passages for a specific book"""
    query = select(Passage).where(Passage.book_id == book_id)
    
    if difficulty:
        query = query.where(Passage.difficulty_level == difficulty)
    
    result = await db.execute(query)
    passages = result.scalars().all()
    
    return [
        PassageResponse(
            id=passage.id,
            text=passage.text[:200] + "..." if len(passage.text) > 200 else passage.text,
            difficulty_level=passage.difficulty_level,
            word_count=passage.word_count,
            complexity_score=passage.complexity_score,
            is_usable=passage.is_usable
        )
        for passage in passages
    ]

