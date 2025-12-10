# GradPilot - Quick Start Guide

Get your premium AI job search assistant up and running in 5 minutes!

## 1. Install Dependencies

```bash
# Install Python dependencies
pip install -r requirements.txt

# Install frontend dependencies
cd frontend
npm install
cd ..
```

## 2. Configure API Keys

Create your `.env` file:

```bash
cp .env.example .env
```

Add your Groq API key (required):

```env
GROQ_API_KEY=your_groq_api_key_here
```

Get your free Groq API key at: https://console.groq.com

## 3. Start the Application

### Option A: Auto-start Script (Recommended)

```bash
./start.sh
```

This will automatically start both backend and frontend.

### Option B: Manual Start

**Terminal 1 - Backend:**
```bash
cd backend
python main.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

## 4. Open the Dashboard

Navigate to: **http://localhost:5173**

You should see the premium multi-tile dashboard with:
- AI Chat interface (left)
- LeetCode Stats (top right)
- Job Applications (bottom right)
- Quick Actions (bottom)

## 5. Try It Out!

Type in the chat:
- "hello" - Get a greeting
- "show my leetcode stats" - View your stats
- "i want to do two sum next" - Get problem recommendations

## Optional: LeetCode Integration

To sync your LeetCode progress:

1. Log in to [leetcode.com](https://leetcode.com)
2. Open Developer Tools (F12)
3. Go to Application > Cookies > https://leetcode.com
4. Copy `LEETCODE_SESSION` and `csrftoken` values
5. Add to `.env`:

```env
LEETCODE_USERNAME=your_username
LEETCODE_SESSION=cookie_value_here
LEETCODE_CSRF_TOKEN=csrf_value_here
```

6. Restart the app and click "Sync" in the LeetCode tile

## Features Overview

### Multi-Tile Dashboard
- **Drag tiles** to reposition
- **Resize** by dragging corners
- **Reset layout** with header button
- **Glassmorphism** design with smooth animations

### AI Chat
- Natural language interface
- Intent-based routing
- Streaming responses (coming soon)
- Context-aware recommendations

### LeetCode Stats
- Auto-sync progress
- Visual difficulty breakdown
- Recent problems list
- Success rate tracking

### Quick Actions
- One-click common tasks
- Sync LeetCode
- Daily prioritization
- Email deadline scanning

## Troubleshooting

**Backend won't start?**
- Check Python 3.10+ is installed: `python3 --version`
- Verify dependencies: `pip list | grep fastapi`

**Frontend won't start?**
- Check Node.js 18+ is installed: `node --version`
- Clear cache: `cd frontend && rm -rf node_modules && npm install`

**Can't connect to backend?**
- Ensure backend is running on port 8000
- Check for CORS errors in browser console
- Test: `curl http://localhost:8000`

**LeetCode sync fails?**
- Verify cookies are fresh (re-copy from browser)
- Check username is correct
- Ensure you're logged into leetcode.com

## Next Steps

- Check out the full [README.md](README.md) for detailed documentation
- Read [LEETCODE_SETUP.md](LEETCODE_SETUP.md) for LeetCode integration details
- Explore the API at `http://localhost:8000/docs`

## Support

Having issues? The app includes helpful error messages. Check:
1. Browser console (F12) for frontend errors
2. Terminal output for backend errors
3. `.env` file has correct API keys

---

Enjoy your premium AI job search assistant!
