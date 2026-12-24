# backend/app/models/book.py
from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, Float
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
    book_id = Column(Integer, nullable=False)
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

# backend/app/models/game.py
from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, Float, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class GameSession(Base):
    __tablename__ = "game_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    session_type = Column(String(50), default="single")  # single, multiplayer, race
    difficulty_level = Column(Integer, nullable=False)
    total_score = Column(Integer, default=0)
    rounds_completed = Column(Integer, default=0)
    status = Column(String(50), default="active")  # active, completed, abandoned
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True))
    
    # Relationships
    user = relationship("User", back_populates="game_sessions")
    rounds = relationship("GameRound", back_populates="session", cascade="all, delete-orphan")

class GameRound(Base):
    __tablename__ = "game_rounds"
    
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("game_sessions.id"), nullable=False)
    passage_id = Column(Integer, ForeignKey("passages.id"), nullable=False)
    blanked_text = Column(Text, nullable=False)  # Text with blanks
    expected_words = Column(Text, nullable=False)  # JSON array
    decoy_words = Column(Text, nullable=False)    # JSON array
    user_answers = Column(Text)  # JSON object of user's answers
    correct_answers = Column(Integer, default=0)
    total_blanks = Column(Integer, nullable=False)
    hints_used = Column(Text)  # JSON array of hints used
    round_score = Column(Integer, default=0)
    time_taken = Column(Float, default=0.0)  # seconds
    completed = Column(Boolean, default=False)
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True))
    
    # Relationships
    session = relationship("GameSession", back_populates="rounds")
    passage = relationship("Passage", back_populates="game_rounds")

class Hint(Base):
    __tablename__ = "hints"
    
    id = Column(Integer, primary_key=True, index=True)
    round_id = Column(Integer, ForeignKey("game_rounds.id"), nullable=False)
    word = Column(String(100), nullable=False)
    hint_type = Column(String(50), nullable=False)  # grammar, pattern, context, ai_definition
    hint_text = Column(Text, nullable=False)
    point_cost = Column(Integer, nullable=False)
    used_at = Column(DateTime(timezone=True), server_default=func.now())

