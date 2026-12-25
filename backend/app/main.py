# backend/app/main.py
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import uvicorn
import logging

from app.core.config import settings
from app.core.database import create_tables
from app.api.auth import router as auth_router
from app.api.books import router as books_router
from app.api.games import router as games_router
from app.api.admin import router as admin_router
from app.api.leaderboard import router as leaderboard_router
from app.services.websocket_manager import manager

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Book-Look API",
    description="A sophisticated word game using classic literature",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for avatars and text files
app.mount("/static", StaticFiles(directory="data"), name="static")

# Include routers
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(books_router, prefix="/api/books", tags=["Books"])
app.include_router(games_router, prefix="/api/games", tags=["Games"])
app.include_router(admin_router, prefix="/api/admin", tags=["Admin"])
app.include_router(leaderboard_router, prefix="/api/leaderboard", tags=["Leaderboard"])

@app.on_event("startup")
async def startup_event():
    """Initialize database and create tables"""
    logger.info("Starting Book-Look API...")
    await create_tables()
    from app.services.starter_library import seed_starter_library
    await seed_starter_library()
    logger.info("Database initialized successfully")

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "message": "Welcome to Book-Look API",
        "version": "2.0.0",
        "status": "running"
    }

@app.websocket("/ws/game/{game_id}")
async def websocket_game_endpoint(websocket: WebSocket, game_id: str):
    """WebSocket endpoint for real-time game features"""
    await manager.connect(websocket, game_id)
    try:
        while True:
            data = await websocket.receive_json()
            await manager.handle_message(data, game_id)
    except WebSocketDisconnect:
        manager.disconnect(websocket, game_id)

@app.websocket("/ws/leaderboard")
async def websocket_leaderboard_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time leaderboard updates"""
    await manager.connect_leaderboard(websocket)
    try:
        while True:
            # Keep connection alive and send periodic updates
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect_leaderboard(websocket)

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
        log_level="info"
    )