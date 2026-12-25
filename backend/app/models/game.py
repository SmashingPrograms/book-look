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

