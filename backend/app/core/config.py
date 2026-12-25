# backend/app/core/config.py
from pydantic_settings import BaseSettings
from typing import List
import secrets
from pydantic import Field

class Settings(BaseSettings):
    """Application settings"""
    
    # API Configuration
    SECRET_KEY: str = Field(default_factory=lambda: secrets.token_urlsafe(32))
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./book_look.db"
    
    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]
    
    # AI Integration
    DEEPSEEK_API_KEY: str = ""
    DEEPSEEK_BASE_URL: str = "https://api.deepseek.com"
    
    # File Storage
    UPLOAD_DIR: str = "data/uploads"
    BOOKS_DIR: str = "data/books"
    AVATARS_DIR: str = "data/avatars"
    
    # Game Configuration
    MAX_DIFFICULTY: int = 9
    MIN_DIFFICULTY: int = 1
    DEFAULT_POINTS_PER_WORD: int = 10
    
    class Config:
        env_file = ".env"

settings = Settings()

