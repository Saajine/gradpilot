# GradPilot - AI-Powered Job Search Assistant

A premium, multi-tile dashboard application for new graduates to manage their job search with AI assistance. Features LeetCode progress tracking, job application management, and intelligent recommendations.

## Features

- **AI Chat Interface** - Conversational AI assistant powered by Groq's LLaMA 3.1
- **LeetCode Integration** - Automatic progress syncing and statistics tracking
- **Multi-Tile Dashboard** - Draggable, resizable windows with glassmorphism design
- **Real-time Updates** - Live data synchronization across all tiles
- **Dark Mode UI** - Premium dark theme with smooth animations
- **Quick Actions** - One-click access to common tasks

## Tech Stack

### Backend
- FastAPI - High-performance Python web framework
- LangGraph - Agentic workflow orchestration
- LangChain - LLM integration
- Groq API - Fast LLM inference (LLaMA 3.1)

### Frontend
- React 18 + TypeScript
- Vite - Lightning-fast build tool
- Tailwind CSS - Utility-first styling
- react-grid-layout - Draggable/resizable tiles
- Framer Motion - Smooth animations
- React Query - Data fetching and caching

## Setup Instructions

### Prerequisites

- Python 3.10+
- Node.js 18+
- npm or yarn

### 1. Clone and Install

```bash
cd gradpilot

# Install Python dependencies
pip install -r requirements.txt

# Install Node dependencies
cd frontend
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```env
# Required: Groq API Key for LLM
GROQ_API_KEY=your_groq_api_key_here

# Optional: LeetCode Integration
LEETCODE_USERNAME=your_leetcode_username
LEETCODE_SESSION=your_leetcode_session_cookie
LEETCODE_CSRF_TOKEN=your_csrf_token
```

#### Getting LeetCode Cookies

1. Log in to [leetcode.com](https://leetcode.com) in your browser
2. Open Developer Tools (F12 or right-click > Inspect)
3. Go to **Application** tab (Chrome) or **Storage** tab (Firefox)
4. Navigate to **Cookies** > `https://leetcode.com`
5. Copy the values of:
   - `LEETCODE_SESSION` cookie
   - `csrftoken` cookie

### 3. Run the Application

#### Option A: Run Both Backend and Frontend

**Terminal 1 - Backend:**
```bash
# From project root
cd backend
python main.py
```

Backend will run on `http://localhost:8000`

**Terminal 2 - Frontend:**
```bash
# From project root
cd frontend
npm run dev
```

Frontend will run on `http://localhost:5173`

#### Option B: CLI Only (No UI)

```bash
# From project root
python main.py
```

### 4. Access the Application

Open your browser and navigate to:
```
http://localhost:5173
```

## Usage Guide

### Chat Interface

Type natural language queries like:
- "sync my leetcode"
- "show my stats"
- "i want to do maximum subarray next"
- "what should I prioritize today"

### LeetCode Tile

- **Auto-refresh**: Stats update every 30 seconds
- **Manual sync**: Click the refresh icon to sync latest submissions
- **Charts**: Visual breakdown by difficulty level
- **Recent problems**: See your last 5 solved problems

### Quick Actions

One-click shortcuts for common tasks:
- Sync LeetCode progress
- Get daily prioritization
- Check email deadlines
- Get problem recommendations

### Window Management

- **Drag tiles**: Click and drag the header (grip icon) to reposition
- **Resize tiles**: Drag from the bottom-right corner
- **Reset layout**: Click "Reset Layout" in the header
- **Fullscreen**: Toggle with the maximize button

## Project Structure

```
gradpilot/
├── backend/
│   ├── main.py              # FastAPI application
│   └── api/                 # API endpoints (future)
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── ChatTile.tsx
│   │   │   ├── LeetCodeStatsTile.tsx
│   │   │   ├── ApplicationsTile.tsx
│   │   │   └── QuickActionsTile.tsx
│   │   ├── services/        # API client
│   │   ├── App.tsx          # Main app component
│   │   └── main.tsx         # Entry point
│   ├── package.json
│   └── vite.config.ts
├── agent/                   # Agent system
│   ├── state.py            # State management
│   ├── graph.py            # Workflow definition
│   ├── nodes.py            # Node handlers
│   └── leetcode_client.py  # LeetCode API client
├── storage/                 # Local data
│   └── leetcode.json       # Tracked problems
├── requirements.txt         # Python dependencies
└── .env                     # Configuration
```

## API Endpoints

### Chat
- `POST /api/v1/chat` - Send message to AI agent

### LeetCode
- `GET /api/v1/leetcode/stats` - Get statistics
- `POST /api/v1/leetcode/sync` - Sync with LeetCode
- `GET /api/v1/leetcode/problems` - List tracked problems

### Applications (Coming Soon)
- `GET /api/v1/applications` - List job applications
- `POST /api/v1/applications` - Create application

## Development

### Backend Development

```bash
# Run with auto-reload
cd backend
uvicorn main:app --reload
```

### Frontend Development

```bash
cd frontend
npm run dev
```

### Build for Production

```bash
# Frontend build
cd frontend
npm run build

# Preview production build
npm run preview
```

## Troubleshooting

### Backend Connection Error

If you see "Make sure backend is running" in the UI:

1. Check that backend is running on `http://localhost:8000`
2. Verify no CORS errors in browser console
3. Test backend directly: `curl http://localhost:8000`

### LeetCode Sync Fails

If sync doesn't work:

1. Verify `LEETCODE_USERNAME` is correct
2. Get fresh cookies from browser (they expire)
3. Check that you're logged into leetcode.com

### Port Already in Use

If ports 8000 or 5173 are busy:

```bash
# Backend - change port in backend/main.py
uvicorn main:app --port 8001

# Frontend - change port in vite.config.ts
server: { port: 5174 }
```

## Future Features

- [ ] Job application tracking with Kanban board
- [ ] Email parsing for OA deadlines
- [ ] Daily task prioritization
- [ ] Interview preparation mode
- [ ] Company research assistant
- [ ] Resume optimization suggestions
- [ ] Calendar integration
- [ ] Mobile responsive design
- [ ] Multi-user support
- [ ] Cloud deployment guide

## Contributing

Contributions welcome! Please feel free to submit issues and pull requests.

## License

MIT License - See LICENSE file for details

## Support

For questions or issues:
- Open an issue on GitHub
- Check existing documentation in `LEETCODE_SETUP.md`

---

Built with by Saajine using Claude Code
