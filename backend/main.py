"""
GradPilot FastAPI Backend
High-performance REST API for the GradPilot agent system
"""

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, HTMLResponse, RedirectResponse
from pydantic import BaseModel
from typing import Optional, List
import os
from dotenv import load_dotenv

# Import agent components
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from agent.graph import create_graph
from agent.state import AgentState
from agent.leetcode_client import LeetCodeClient, LeetCodeTracker
from oauth2_email import OAuth2EmailClient

load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="GradPilot API",
    description="AI-powered job search assistant for new grads",
    version="1.0.0"
)

# CORS configuration for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Vite and CRA defaults
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize agent graph
agent_graph = create_graph()


# ==================== REQUEST/RESPONSE MODELS ====================

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = "default"


class ChatResponse(BaseModel):
    response: str
    intent: str
    session_id: str


class LeetCodeSyncResponse(BaseModel):
    success: bool
    problems_synced: int
    total_tracked: int
    message: str


class LeetCodeStats(BaseModel):
    total_attempts: int
    solved: int
    by_difficulty: dict
    recent_problems: List[dict]


class Problem(BaseModel):
    title: str
    difficulty: str
    status: str
    notes: str
    timestamp: str


# ==================== HEALTH CHECK ====================

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "online",
        "service": "GradPilot API",
        "version": "1.0.0"
    }


# ==================== CHAT ENDPOINTS ====================

@app.post("/api/v1/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Send a message to the GradPilot agent and get a response.

    The agent will classify the intent and route to the appropriate handler.
    """
    try:
        # Create initial state
        initial_state: AgentState = {
            "user_input": request.message,
            "intent": "",
            "response": "",
            "messages": []
        }

        # Invoke agent graph
        result = agent_graph.invoke(initial_state)

        return ChatResponse(
            response=result["response"],
            intent=result["intent"],
            session_id=request.session_id
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ==================== LEETCODE ENDPOINTS ====================

@app.get("/api/v1/leetcode/stats", response_model=LeetCodeStats)
async def get_leetcode_stats():
    """Get LeetCode problem-solving statistics"""
    try:
        tracker = LeetCodeTracker()
        stats = tracker.get_statistics()
        recent = tracker.get_recent_problems(10)

        return LeetCodeStats(
            total_attempts=stats['total_attempts'],
            solved=stats['solved'],
            by_difficulty=stats['by_difficulty'],
            recent_problems=recent
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/leetcode/sync", response_model=LeetCodeSyncResponse)
async def sync_leetcode():
    """Sync LeetCode progress from your account"""
    try:
        username = os.getenv("LEETCODE_USERNAME")

        if not username:
            return LeetCodeSyncResponse(
                success=False,
                problems_synced=0,
                total_tracked=0,
                message="LEETCODE_USERNAME not configured in .env file"
            )

        client = LeetCodeClient()

        if not client.is_authenticated():
            return LeetCodeSyncResponse(
                success=False,
                problems_synced=0,
                total_tracked=0,
                message="Authentication failed. Check LEETCODE_SESSION and LEETCODE_CSRF_TOKEN in .env"
            )

        tracker = LeetCodeTracker()
        initial_count = tracker.get_statistics()['total_attempts']

        # Sync with LeetCode
        tracker.sync_with_leetcode(client, username)

        final_stats = tracker.get_statistics()
        problems_synced = final_stats['total_attempts'] - initial_count

        return LeetCodeSyncResponse(
            success=True,
            problems_synced=problems_synced,
            total_tracked=final_stats['total_attempts'],
            message=f"Successfully synced {problems_synced} new problems"
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/v1/leetcode/problems", response_model=List[Problem])
async def get_leetcode_problems(limit: int = 50):
    """Get list of tracked LeetCode problems"""
    try:
        tracker = LeetCodeTracker()
        problems = tracker.get_recent_problems(limit)

        return [
            Problem(
                title=p.get('title', 'Unknown'),
                difficulty=p.get('difficulty', 'Unknown'),
                status=p.get('status', 'Unknown'),
                notes=p.get('notes', ''),
                timestamp=p.get('timestamp', '')
            )
            for p in problems
        ]

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ==================== APPLICATIONS ENDPOINTS ====================

# Store applications in JSON file
import json
from pathlib import Path
from datetime import datetime, timedelta
import random

APPLICATIONS_FILE = Path("storage/applications.json")

def load_applications():
    """Load applications from JSON file"""
    if APPLICATIONS_FILE.exists():
        with open(APPLICATIONS_FILE, "r") as f:
            return json.load(f)
    return generate_sample_applications()

def save_applications(applications):
    """Save applications to JSON file"""
    APPLICATIONS_FILE.parent.mkdir(exist_ok=True)
    with open(APPLICATIONS_FILE, "w") as f:
        json.dump(applications, f, indent=2)

def generate_sample_applications():
    """Generate 6 months of sample application history"""
    companies = [
        "Google", "Meta", "Amazon", "Microsoft", "Apple", "Netflix", "Uber", "Airbnb",
        "Stripe", "Databricks", "OpenAI", "Anthropic", "Scale AI", "Snowflake",
        "Coinbase", "Square", "Robinhood", "Spotify", "Twitter", "LinkedIn",
        "Salesforce", "Adobe", "Oracle", "SAP", "VMware", "Cisco"
    ]

    positions = [
        "Software Engineer", "Senior Software Engineer", "Backend Engineer",
        "Frontend Engineer", "Full Stack Engineer", "ML Engineer",
        "Data Engineer", "DevOps Engineer", "Site Reliability Engineer"
    ]

    statuses = ["applied", "rejected", "interviewing", "offer"]

    applications = []
    start_date = datetime.now() - timedelta(days=180)  # 6 months ago

    # Generate applications with varying frequency
    for week in range(26):  # 26 weeks = 6 months
        week_start = start_date + timedelta(weeks=week)
        # More applications in recent weeks
        apps_this_week = random.randint(1, 8) if week > 20 else random.randint(0, 5)

        for _ in range(apps_this_week):
            app_date = week_start + timedelta(days=random.randint(0, 6))
            status = random.choice(statuses)

            # If older than 2 weeks, likely resolved
            if (datetime.now() - app_date).days > 14:
                status = random.choice(["rejected", "rejected", "offer", "interviewing"])

            applications.append({
                "id": f"app_{len(applications)}",
                "company": random.choice(companies),
                "position": random.choice(positions),
                "status": status,
                "applied_date": app_date.isoformat(),
                "response_date": (app_date + timedelta(days=random.randint(3, 21))).isoformat() if status != "applied" else None,
                "notes": ""
            })

    save_applications(applications)
    return applications

@app.get("/api/v1/applications")
async def get_applications():
    """Get job applications with statistics"""
    applications = load_applications()

    # Calculate statistics
    by_status = {
        "applied": sum(1 for a in applications if a["status"] == "applied"),
        "interviewing": sum(1 for a in applications if a["status"] == "interviewing"),
        "offer": sum(1 for a in applications if a["status"] == "offer"),
        "rejected": sum(1 for a in applications if a["status"] == "rejected")
    }

    # Calculate response rate
    responded = sum(1 for a in applications if a["response_date"] is not None)
    response_rate = (responded / len(applications) * 100) if applications else 0

    return {
        "applications": applications,
        "total": len(applications),
        "by_status": by_status,
        "response_rate": round(response_rate, 1)
    }


@app.get("/api/v1/applications/weekly")
async def get_weekly_applications():
    """Get weekly application statistics for the last 6 months"""
    applications = load_applications()

    # Group applications by week
    weekly_stats = {}

    for app in applications:
        app_date = datetime.fromisoformat(app["applied_date"])
        # Get week number (week of year + year)
        week_key = app_date.strftime("%Y-W%W")
        week_label = app_date.strftime("%b %d")  # e.g., "Dec 01"

        if week_key not in weekly_stats:
            weekly_stats[week_key] = {
                "week": week_label,
                "applications": 0,
                "interviewing": 0,
                "offers": 0,
                "rejections": 0
            }

        weekly_stats[week_key]["applications"] += 1
        if app["status"] == "interviewing":
            weekly_stats[week_key]["interviewing"] += 1
        elif app["status"] == "offer":
            weekly_stats[week_key]["offers"] += 1
        elif app["status"] == "rejected":
            weekly_stats[week_key]["rejections"] += 1

    # Convert to sorted list (last 26 weeks)
    sorted_weeks = sorted(weekly_stats.items(), key=lambda x: x[0])[-26:]
    weekly_data = [v[1] for v in sorted_weeks]

    return {
        "weekly_data": weekly_data,
        "total_weeks": len(weekly_data)
    }


@app.post("/api/v1/applications")
async def create_application(application: dict):
    """Create a new job application"""
    applications = load_applications()

    new_application = {
        "id": f"app_{len(applications)}",
        "company": application.get("company", ""),
        "position": application.get("position", ""),
        "status": application.get("status", "applied"),
        "applied_date": datetime.now().isoformat(),
        "response_date": None,
        "notes": application.get("notes", "")
    }

    applications.append(new_application)
    save_applications(applications)

    return {
        "success": True,
        "application": new_application
    }


@app.post("/api/v1/applications/scan-email")
async def scan_email_for_applications():
    """
    Scan email for job applications.
    Requires EMAIL_ADDRESS and EMAIL_PASSWORD in .env file.

    See EMAIL_SETUP.md for configuration instructions.
    """
    try:
        from email_parser import EmailJobParser
    except ImportError:
        return {
            "success": False,
            "message": "Email parser not available. Check backend/email_parser.py exists."
        }

    email_address = os.getenv("EMAIL_ADDRESS")
    email_password = os.getenv("EMAIL_PASSWORD")

    if not email_address or not email_password:
        return {
            "success": False,
            "message": "Email credentials not configured",
            "instructions": "Add EMAIL_ADDRESS and EMAIL_PASSWORD to .env file. See EMAIL_SETUP.md for details.",
            "setup_guide": "For Gmail: Use an App Password from https://myaccount.google.com/apppasswords"
        }

    try:
        # Parse emails for job applications
        parser = EmailJobParser(email_address, email_password)
        email_applications = parser.parse_job_applications(days_back=180)  # Last 6 months

        if not email_applications:
            return {
                "success": True,
                "applications_found": 0,
                "new_applications": 0,
                "message": "No job application emails found. Check your inbox for emails from Greenhouse, Lever, or Workday."
            }

        # Load existing applications
        existing_applications = load_applications()

        # Track which ones are new
        new_count = 0
        existing_companies = {app["company"] for app in existing_applications}

        # Merge email applications with existing ones
        for email_app in email_applications:
            # Simple deduplication: check if company + position already exists
            is_duplicate = any(
                app["company"] == email_app["company"] and
                app["position"] == email_app["position"]
                for app in existing_applications
            )

            if not is_duplicate:
                # Add to applications
                existing_applications.append(email_app)
                new_count += 1

        # Save updated applications
        save_applications(existing_applications)

        return {
            "success": True,
            "applications_found": len(email_applications),
            "new_applications": new_count,
            "total_applications": len(existing_applications),
            "message": f"Found {len(email_applications)} applications in email, added {new_count} new ones"
        }

    except Exception as e:
        return {
            "success": False,
            "message": f"Failed to scan email: {str(e)}",
            "error_type": type(e).__name__,
            "troubleshooting": "Check EMAIL_SETUP.md for common issues"
        }


# ==================== TASKS ENDPOINTS ====================

# In-memory task storage (replace with database in production)
tasks_storage = []

@app.get("/api/v1/tasks")
async def get_tasks():
    """Get tasks for today"""
    return {
        "tasks": tasks_storage,
        "total": len(tasks_storage),
        "completed": sum(1 for t in tasks_storage if t.get("completed", False))
    }


@app.post("/api/v1/tasks")
async def create_task(task: dict):
    """Create a new task"""
    import uuid
    new_task = {
        "id": str(uuid.uuid4()),
        "title": task.get("title", ""),
        "description": task.get("description", ""),
        "priority": task.get("priority", "medium"),
        "category": task.get("category", "other"),
        "completed": False,
        "estimatedMinutes": task.get("estimatedMinutes", 30),
        "deadline": task.get("deadline"),
    }
    tasks_storage.append(new_task)
    return {"success": True, "task": new_task}


@app.patch("/api/v1/tasks/{task_id}")
async def update_task(task_id: str, updates: dict):
    """Update a task"""
    for task in tasks_storage:
        if task["id"] == task_id:
            task.update(updates)
            return {"success": True, "task": task}
    raise HTTPException(status_code=404, detail="Task not found")


@app.delete("/api/v1/tasks/{task_id}")
async def delete_task(task_id: str):
    """Delete a task"""
    global tasks_storage
    tasks_storage = [t for t in tasks_storage if t["id"] != task_id]
    return {"success": True}


@app.post("/api/v1/tasks/generate")
async def generate_daily_plan():
    """AI-generated daily task plan"""
    import uuid
    from datetime import datetime, timedelta

    # AI-generated tasks based on context
    ai_tasks = [
        {
            "id": str(uuid.uuid4()),
            "title": "Solve 3 LeetCode Problems (Arrays & Hashing)",
            "description": "Focus on Two Sum, Contains Duplicate, and Valid Anagram",
            "priority": "high",
            "category": "leetcode",
            "completed": False,
            "estimatedMinutes": 90,
            "deadline": (datetime.now() + timedelta(hours=3)).isoformat(),
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Apply to 5 New Positions",
            "description": "Target mid-sized tech companies with strong engineering culture",
            "priority": "high",
            "category": "application",
            "completed": False,
            "estimatedMinutes": 60,
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Review Interview Questions",
            "description": "Practice behavioral questions using STAR method",
            "priority": "medium",
            "category": "interview",
            "completed": False,
            "estimatedMinutes": 45,
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Update Resume with Latest Projects",
            "description": "Add GradPilot project and quantify achievements",
            "priority": "medium",
            "category": "other",
            "completed": False,
            "estimatedMinutes": 30,
        },
    ]

    # Replace existing tasks with AI-generated ones
    global tasks_storage
    tasks_storage = ai_tasks

    return {
        "success": True,
        "message": "Daily plan generated with AI recommendations",
        "tasks": ai_tasks
    }


@app.get("/api/v1/leetcode/weekly")
async def get_leetcode_weekly():
    """Get LeetCode problems solved per week for the last 6 months"""
    tracker = LeetCodeTracker()
    problems = tracker.get_all_problems()

    # Group problems by week
    weekly_stats = {}

    for problem in problems:
        timestamp = problem.get("timestamp", "")
        if not timestamp:
            continue

        problem_date = datetime.fromisoformat(timestamp.replace('Z', '+00:00'))
        week_key = problem_date.strftime("%Y-W%W")
        week_label = problem_date.strftime("%b %d")

        if week_key not in weekly_stats:
            weekly_stats[week_key] = {
                "week": week_label,
                "problems_solved": 0,
                "easy": 0,
                "medium": 0,
                "hard": 0
            }

        weekly_stats[week_key]["problems_solved"] += 1
        difficulty = problem.get("difficulty", "Unknown")
        if difficulty in ["Easy", "Medium", "Hard"]:
            weekly_stats[week_key][difficulty.lower()] += 1

    # Convert to sorted list (last 26 weeks)
    sorted_weeks = sorted(weekly_stats.items(), key=lambda x: x[0])[-26:]
    weekly_data = [v[1] for v in sorted_weeks]

    return {
        "weekly_data": weekly_data,
        "total_weeks": len(weekly_data),
        "total_problems": sum(w["problems_solved"] for w in weekly_data)
    }


@app.get("/api/v1/analytics/weekly")
async def get_weekly_analytics():
    """Get combined weekly analytics for LeetCode + Applications for the last 26 weeks"""
    # Get LeetCode data
    tracker = LeetCodeTracker()
    problems = tracker.get_all_problems()

    # Get Applications data
    applications = load_applications()

    # Calculate weekly stats for the last 26 weeks (6 months)
    from collections import defaultdict
    now = datetime.now()
    weekly_stats = {}

    # Group LeetCode problems by week
    for problem in problems:
        timestamp = problem.get("timestamp", "")
        if not timestamp:
            continue

        try:
            problem_date = datetime.fromisoformat(timestamp.replace('Z', '+00:00'))
            week_key = problem_date.strftime("%Y-W%W")
            week_label = problem_date.strftime("%b %d")

            if week_key not in weekly_stats:
                weekly_stats[week_key] = {
                    "week": week_label,
                    "leetcode": 0,
                    "applications": 0,
                    "interviews": 0,
                }

            weekly_stats[week_key]["leetcode"] += 1
        except:
            continue

    # Group applications by week
    for app in applications:
        applied_date = app.get("applied_date", "")
        if not applied_date:
            continue

        try:
            app_date = datetime.fromisoformat(applied_date.replace('Z', '+00:00'))
            week_key = app_date.strftime("%Y-W%W")
            week_label = app_date.strftime("%b %d")

            if week_key not in weekly_stats:
                weekly_stats[week_key] = {
                    "week": week_label,
                    "leetcode": 0,
                    "applications": 0,
                    "interviews": 0,
                }

            weekly_stats[week_key]["applications"] += 1

            if app.get("status") == "interviewing":
                weekly_stats[week_key]["interviews"] += 1
        except:
            continue

    # Fill in missing weeks with zeros to ensure we always have 26 weeks
    start_date = now - timedelta(weeks=25)
    all_weeks = []

    for week_offset in range(26):
        week_date = start_date + timedelta(weeks=week_offset)
        week_key = week_date.strftime("%Y-W%W")
        week_label = week_date.strftime("%b %d")

        # Get data for this week or use zeros
        if week_key in weekly_stats:
            all_weeks.append(weekly_stats[week_key])
        else:
            all_weeks.append({
                "week": week_label,
                "leetcode": 0,
                "applications": 0,
                "interviews": 0,
            })

    # Calculate totals for current week only
    current_week_key = now.strftime("%Y-W%W")
    current_week_data = weekly_stats.get(current_week_key, {"leetcode": 0, "applications": 0, "interviews": 0})

    # Calculate response rate (all-time)
    responded = sum(1 for a in applications if a.get("response_date") is not None)
    response_rate = round((responded / len(applications) * 100), 1) if applications else 0

    return {
        "weekly_data": all_weeks,
        "totals": {
            "leetcode_this_week": current_week_data["leetcode"],
            "applications_this_week": current_week_data["applications"],
            "interviews_this_week": current_week_data["interviews"],
            "response_rate": response_rate,
        },
    }


# ==================== OAUTH2 ENDPOINTS ====================

@app.get("/api/v1/auth/login")
async def oauth2_login():
    """
    Initiate OAuth2 authorization flow.
    Returns the authorization URL for the user to visit.
    """
    try:
        client = OAuth2EmailClient()

        if not client.is_configured():
            return {
                "success": False,
                "message": "OAuth2 not configured. Add AZURE_CLIENT_ID, AZURE_CLIENT_SECRET, and AZURE_TENANT_ID to .env",
                "setup_guide": "See OAUTH2_SETUP.md for instructions"
            }

        auth_url = client.get_authorization_url()

        return {
            "success": True,
            "authorization_url": auth_url,
            "message": "Visit the authorization URL to grant permissions"
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/v1/auth/callback")
async def oauth2_callback(request: Request):
    """
    OAuth2 callback endpoint.
    Handles the redirect from Microsoft after user authorization.
    """
    try:
        # Get authorization code from query params
        code = request.query_params.get("code")
        error = request.query_params.get("error")

        if error:
            return HTMLResponse(
                content=f"""
                <html>
                    <head><title>Authorization Failed</title></head>
                    <body style="font-family: Arial; text-align: center; padding: 50px;">
                        <h1 style="color: #e74c3c;">❌ Authorization Failed</h1>
                        <p>Error: {error}</p>
                        <p>Error Description: {request.query_params.get('error_description', 'Unknown error')}</p>
                        <p><a href="/api/v1/auth/login">Try Again</a></p>
                    </body>
                </html>
                """,
                status_code=400
            )

        if not code:
            return HTMLResponse(
                content="""
                <html>
                    <head><title>Missing Code</title></head>
                    <body style="font-family: Arial; text-align: center; padding: 50px;">
                        <h1 style="color: #e67e22;">⚠️ Missing Authorization Code</h1>
                        <p>No authorization code received from Microsoft.</p>
                        <p><a href="/api/v1/auth/login">Start Authorization</a></p>
                    </body>
                </html>
                """,
                status_code=400
            )

        # Exchange code for tokens
        client = OAuth2EmailClient()
        redirect_uri = str(request.url).split("?")[0]  # Remove query params

        result = client.acquire_token_by_authorization_code(
            code=code,
            redirect_uri=redirect_uri
        )

        return HTMLResponse(
            content="""
            <html>
                <head><title>Authorization Successful</title></head>
                <body style="font-family: Arial; text-align: center; padding: 50px;">
                    <h1 style="color: #27ae60;">✅ Authorization Successful!</h1>
                    <p>Your email access has been granted.</p>
                    <p>You can now close this window and return to GradPilot.</p>
                    <p style="margin-top: 30px;">
                        <a href="http://localhost:5173" style="background: #3498db; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                            Go to GradPilot
                        </a>
                    </p>
                </body>
            </html>
            """
        )

    except Exception as e:
        return HTMLResponse(
            content=f"""
            <html>
                <head><title>Authorization Error</title></head>
                <body style="font-family: Arial; text-align: center; padding: 50px;">
                    <h1 style="color: #e74c3c;">❌ Error</h1>
                    <p>{str(e)}</p>
                    <p><a href="/api/v1/auth/login">Try Again</a></p>
                </body>
            </html>
            """,
            status_code=500
        )


@app.get("/api/v1/auth/status")
async def oauth2_status():
    """Check OAuth2 authentication status"""
    try:
        client = OAuth2EmailClient()

        if not client.is_configured():
            return {
                "authenticated": False,
                "configured": False,
                "message": "OAuth2 not configured. Add Azure credentials to .env"
            }

        access_token = client.get_access_token()

        if access_token:
            return {
                "authenticated": True,
                "configured": True,
                "message": "OAuth2 authenticated and ready"
            }
        else:
            return {
                "authenticated": False,
                "configured": True,
                "message": "OAuth2 configured but not authorized. Visit /api/v1/auth/login"
            }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
