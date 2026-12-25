# Modern Book-Look App

A sophisticated word game built with React and FastAPI that creates fill-in-the-blank puzzles from classic literature.

## Feature overview and development goals

- 🎮 **Drag & Drop Gameplay** - Modern, intuitive word placement using @dnd-kit
- 🤖 **AI-Powered Hints** - Smart contextual hints powered by DeepSeek AI
- 📚 **Literature Processing** - Automated parsing of Project Gutenberg texts
- 🏆 **Real-time Leaderboards** - Live competitive scoring with WebSockets
- 👥 **Multiplayer Racing** - Race other players through the same passages
- 📊 **Admin Dashboard** - Complete user and content management
- 📱 **Mobile Optimized** - Beautiful custom literary-inspired design
- 🔐 **JWT Authentication** - Secure user accounts with role-based access

## Tech Stack

### Frontend
- React 19 with Vite
- TypeScript for type safety
- @dnd-kit for drag and drop
- Tailwind CSS for styling
- React Query for data fetching
- WebSocket for real-time features
- Vitest for testing

### Backend
- FastAPI with async/await
- SQLAlchemy (async) with SQLite
- JWT authentication
- WebSocket support
- DeepSeek AI integration
- Comprehensive test suite

## Run locally

The playable single-player flow includes registration, login, puzzle generation, drag-and-drop or click placement, hints, saved scores, and a leaderboard. An empty database gets a starter excerpt from *Alice’s Adventures in Wonderland*. The difficulty level changes the number of blanks. Multiplayer races and the admin dashboard are still under development.

Use Node 22.12+ and Python 3.14 (tested locally). From the repository root, start the API in one terminal:

```sh
cd backend
python3.14 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Start the frontend in another terminal:

```sh
cd frontend
npm ci
npm run dev -- --host 127.0.0.1
```

Open http://127.0.0.1:5173 and create a local account. Vite proxies API and WebSocket traffic to port 8000. API documentation is available at http://127.0.0.1:8000/docs.

SQLite stores progress in `backend/book_look.db`. Set a random `SECRET_KEY` in `backend/.env` to keep login tokens valid across restarts. A DeepSeek key is optional; the app supplies local hints without it.

## Project Structure

```
book-look-modern/
├── README.md
├── frontend/                 # React application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API services
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # Utility functions
│   │   └── tests/          # Component tests
│   ├── package.json
│   ├── vite.config.ts
│   └── vitest.config.ts
└── backend/                 # FastAPI application
    ├── app/
    │   ├── api/            # API routes
    │   ├── core/           # Core configuration
    │   ├── models/         # Database models
    │   ├── services/       # Business logic
    │   ├── utils/          # Utility functions
    │   └── tests/          # API tests
    ├── data/               # Text files and uploads
    ├── requirements.txt
    └── pytest.ini
```

## Game Mechanics

### Difficulty System
The app uses a sophisticated difficulty algorithm that considers:
- **Vocabulary Complexity**: Word frequency and reading level
- **Sentence Structure**: Grammar complexity and length
- **Historical Context**: Era-appropriate language difficulty
- **9 Difficulty Levels**: From beginner (1) to expert (9)

### Hint System
- **Grammar Hints** (5 points): Part of speech identification
- **Pattern Hints** (8 points): Letter patterns and word length
- **Context Hints** (10 points): Historical and literary context
- **AI Definition Hints** (15 points): Smart AI-generated clues
- **Progressive Pricing**: Hints get cheaper as you struggle

### Scoring
- Base points per word based on difficulty and length
- Bonus points for speed and accuracy
- Penalty for incorrect attempts and hint usage
- Multiplayer bonuses for competitive play

## Real-time Features

### WebSocket Events
- Live leaderboard updates
- Multiplayer game state synchronization
- Real-time hint sharing
- Admin monitoring dashboard

### Multiplayer Racing
- Race other players through identical passages
- Live progress tracking
- Spectator mode for completed games
- Tournament-style competitions

## Admin Features

### Content Management
- Upload and process new books from Project Gutenberg
- Manage difficulty algorithms and parameters
- Content moderation and filtering
- Passage quality analytics

### User Management
- User role assignment (player, moderator, admin)
- Account management and statistics
- Gameplay analytics and insights
- Real-time session monitoring

## API Documentation

Once running, visit `http://localhost:8000/docs` for interactive API documentation.

## Testing

### Frontend Tests
```bash
cd frontend
npm run test        # Run all tests
npm run test:watch  # Watch mode
npm run build       # Type-check and build for production
```

### Backend Tests
```bash
cd backend
pytest              # Run all tests

pytest -v           # Verbose output
```

## Environment Variables

### Backend (.env)
```
SECRET_KEY=your-secret-key
DEEPSEEK_API_KEY=your-deepseek-api-key
DATABASE_URL=sqlite+aiosqlite:///./book_look.db
CORS_ORIGINS=["http://127.0.0.1:5173","http://localhost:5173"]
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## License

MIT License - see LICENSE file for details