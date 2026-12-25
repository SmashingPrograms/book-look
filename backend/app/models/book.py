# backend/app/models/book.py
from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, Float, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class Book(Base):
    __tablename__ = "books"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    author = Column(String(255), nullable=False)
    year = Column(Integer)
    genre = Column(String(100))
    gutenberg_url = Column(String(500))
    simple_title = Column(String(255))  # For file naming
    start_marker = Column(Text)  # Text to start extraction
    end_marker = Column(Text)    # Text to end extraction
    processing_status = Column(String(50), default="pending")  # pending, processing, completed, error
    processing_version = Column(String(20), default="v1.0")
    file_path = Column(String(500))  # Path to processed text file
    word_count = Column(Integer, default=0)
    reading_level = Column(Float, default=0.0)  # Flesch-Kincaid grade level
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    passages = relationship("Passage", back_populates="book", cascade="all, delete-orphan")

class Passage(Base):
    __tablename__ = "passages"
    
    id = Column(Integer, primary_key=True, index=True)
    book_id = Column(Integer, ForeignKey("books.id"), nullable=False)
    text = Column(Text, nullable=False)
    difficulty_level = Column(Integer, nullable=False)  # 1-9
    passage_order = Column(Integer, nullable=False)  # Sequential position in book
    word_count = Column(Integer, nullable=False)
    complexity_score = Column(Float, default=0.0)  # Vocabulary complexity
    grammar_score = Column(Float, default=0.0)     # Grammar complexity
    is_usable = Column(Boolean, default=True)
    filtered_words = Column(Text)  # JSON array of inappropriate words found
    processing_version = Column(String(20), default="v1.0")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    book = relationship("Book", back_populates="passages")
    game_rounds = relationship("GameRound", back_populates="passage")

class Filter(Base):
    __tablename__ = "content_filters"
    
    id = Column(Integer, primary_key=True, index=True)
    filter_text = Column(String(100), nullable=False)
    filter_type = Column(String(50), default="profanity")  # profanity, inappropriate, etc.
    description = Column(Text)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

