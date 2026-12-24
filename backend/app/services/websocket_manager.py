# backend/app/services/websocket_manager.py
import json
import asyncio
from typing import Dict, List, Set
from fastapi import WebSocket

class WebSocketManager:
    """Manages WebSocket connections for real-time features"""
    
    def __init__(self):
        # Game room connections: {room_id: {websocket: user_data}}
        self.game_connections: Dict[str, Dict[WebSocket, dict]] = {}
        
        # Leaderboard connections
        self.leaderboard_connections: Set[WebSocket] = set()
        
        # Admin monitoring connections
        self.admin_connections: Set[WebSocket] = set()
    
    async def connect(self, websocket: WebSocket, room_id: str, user_data: dict = None):
        """Connect user to a game room"""
        await websocket.accept()
        
        if room_id not in self.game_connections:
            self.game_connections[room_id] = {}
        
        self.game_connections[room_id][websocket] = user_data or {}
        
        # Notify room about new player
        await self.broadcast_to_room(room_id, {
            "type": "player_joined",
            "user": user_data.get("username", "Anonymous") if user_data else "Anonymous",
            "players_count": len(self.game_connections[room_id])
        })
    
    def disconnect(self, websocket: WebSocket, room_id: str):
        """Disconnect user from game room"""
        if room_id in self.game_connections and websocket in self.game_connections[room_id]:
            user_data = self.game_connections[room_id][websocket]
            del self.game_connections[room_id][websocket]
            
            # Clean up empty rooms
            if not self.game_connections[room_id]:
                del self.game_connections[room_id]
            else:
                # Notify remaining players
                asyncio.create_task(self.broadcast_to_room(room_id, {
                    "type": "player_left",
                    "user": user_data.get("username", "Anonymous"),
                    "players_count": len(self.game_connections[room_id])
                }))
    
    async def connect_leaderboard(self, websocket: WebSocket):
        """Connect to leaderboard updates"""
        await websocket.accept()
        self.leaderboard_connections.add(websocket)
    
    def disconnect_leaderboard(self, websocket: WebSocket):
        """Disconnect from leaderboard updates"""
        self.leaderboard_connections.discard(websocket)
    
    async def connect_admin(self, websocket: WebSocket):
        """Connect admin monitoring"""
        await websocket.accept()
        self.admin_connections.add(websocket)
    
    def disconnect_admin(self, websocket: WebSocket):
        """Disconnect admin monitoring"""
        self.admin_connections.discard(websocket)
    
    async def broadcast_to_room(self, room_id: str, message: dict):
        """Send message to all connections in a room"""
        if room_id not in self.game_connections:
            return
        
        disconnected = []
        for websocket in self.game_connections[room_id]:
            try:
                await websocket.send_text(json.dumps(message))
            except:
                disconnected.append(websocket)
        
        # Clean up disconnected sockets
        for websocket in disconnected:
            self.disconnect(websocket, room_id)
    
    async def broadcast_leaderboard_update(self, leaderboard_data: dict):
        """Send leaderboard update to all connected clients"""
        message = {
            "type": "leaderboard_update",
            "data": leaderboard_data
        }
        
        disconnected = []
        for websocket in self.leaderboard_connections:
            try:
                await websocket.send_text(json.dumps(message))
            except:
                disconnected.append(websocket)
        
        # Clean up disconnected sockets
        for websocket in disconnected:
            self.leaderboard_connections.discard(websocket)
    
    async def broadcast_admin_alert(self, alert_data: dict):
        """Send admin alert to monitoring dashboards"""
        message = {
            "type": "admin_alert",
            "data": alert_data
        }
        
        disconnected = []
        for websocket in self.admin_connections:
            try:
                await websocket.send_text(json.dumps(message))
            except:
                disconnected.append(websocket)
        
        # Clean up disconnected sockets
        for websocket in disconnected:
            self.admin_connections.discard(websocket)
    
    async def handle_message(self, data: dict, room_id: str):
        """Handle incoming WebSocket messages"""
        message_type = data.get("type")
        
        if message_type == "word_placed":
            # Broadcast player progress to room
            await self.broadcast_to_room(room_id, {
                "type": "player_progress",
                "user": data.get("user"),
                "word": data.get("word"),
                "position": data.get("position"),
                "correct": data.get("correct", False)
            })
        
        elif message_type == "hint_used":
            # Broadcast hint usage (for multiplayer context)
            await self.broadcast_to_room(room_id, {
                "type": "hint_shared",
                "user": data.get("user"),
                "hint_type": data.get("hint_type"),
                "word_position": data.get("word_position")
            })
        
        elif message_type == "game_completed":
            # Broadcast game completion
            await self.broadcast_to_room(room_id, {
                "type": "game_finished",
                "user": data.get("user"),
                "score": data.get("score"),
                "time": data.get("time")
            })
            
            # Also update leaderboard
            await self.broadcast_leaderboard_update({
                "recent_completion": {
                    "user": data.get("user"),
                    "score": data.get("score")
                }
            })

# Create global manager instance
manager = WebSocketManager()