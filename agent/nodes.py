# Node logic for LangGraph (classifier, handlers)

import os
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage
from agent.state import AgentState
from agent.leetcode_client import LeetCodeClient, LeetCodeTracker

load_dotenv()


def classify_intent(state: AgentState) -> AgentState:
    """
    Classify user input into one of the predefined intents using Groq's llama-3.1-8b-instant.

    Intents:
    - prioritize: User asking what to focus on today
    - leetcode: Logging problems or asking for recommendations
    - applications: Tracking job applications
    - email: Checking emails for deadlines
    - general: Anything else
    """
    llm = ChatGroq(
        model="llama-3.1-8b-instant",
        api_key=os.getenv("GROQ_API_KEY"),
        temperature=0
    )

    system_prompt = """You are an intent classifier for GradPilot, a productivity tool for new grads.

Classify the user's input into exactly ONE of these intents:
- "prioritize" - User asking what to focus on today, daily tasks, or what they should work on
- "leetcode" - Logging LeetCode problems, asking for practice recommendations, or discussing coding problems
- "applications" - Tracking job applications, adding/updating/viewing applications
- "email" - Checking emails for OA deadlines or parsing email content
- "general" - General questions, greetings, or anything that doesn't fit above categories

Respond with ONLY the intent name, nothing else."""

    messages = [
        SystemMessage(content=system_prompt),
        HumanMessage(content=state["user_input"])
    ]

    response = llm.invoke(messages)
    intent = response.content.strip().lower()

    # Validate intent
    valid_intents = ["prioritize", "leetcode", "applications", "email", "general"]
    if intent not in valid_intents:
        intent = "general"

    state["intent"] = intent
    return state


def handle_general(state: AgentState) -> AgentState:
    """
    Handle general queries that don't fit into specific categories.
    Provides a friendly response using Groq's llama-3.1-8b-instant.
    """
    llm = ChatGroq(
        model="llama-3.1-8b-instant",
        api_key=os.getenv("GROQ_API_KEY"),
        temperature=0.7
    )

    system_prompt = """You are GradPilot, a helpful AI assistant for new grads managing their job search.

You can help with:
- Daily prioritization (what to focus on today)
- LeetCode practice tracking and recommendations
- Job application tracking
- Email parsing for OA deadlines

Respond in a friendly, concise manner. If the user's question is general or a greeting,
acknowledge it and briefly mention what you can help with."""

    messages = [
        SystemMessage(content=system_prompt),
        HumanMessage(content=state["user_input"])
    ]

    response = llm.invoke(messages)
    state["response"] = response.content

    return state


def handle_leetcode(state: AgentState) -> AgentState:
    """
    Handle LeetCode-related queries and actions.
    Supports syncing progress, viewing stats, and logging problems.
    """
    user_input = state["user_input"].lower()

    # Initialize LeetCode client and tracker
    client = LeetCodeClient()
    tracker = LeetCodeTracker()

    # Determine the user's intent with LeetCode
    llm = ChatGroq(
        model="llama-3.1-8b-instant",
        api_key=os.getenv("GROQ_API_KEY"),
        temperature=0
    )

    system_prompt = """You are analyzing a LeetCode-related request. Determine what the user wants:

1. "sync" - User wants to sync their LeetCode progress (e.g., "sync my leetcode", "update my progress")
2. "stats" - User wants to see their statistics (e.g., "show my stats", "how many problems")
3. "log" - User wants to manually log a problem (e.g., "I solved Two Sum", "log problem")
4. "plan" - User wants to plan which problems to solve next (e.g., "I want to do maximum subarray next", "recommend problems")
5. "help" - User needs help or general info about LeetCode features

Respond with ONLY one of: sync, stats, log, plan, help"""

    messages = [
        SystemMessage(content=system_prompt),
        HumanMessage(content=state["user_input"])
    ]

    response = llm.invoke(messages)
    action = response.content.strip().lower()

    # Handle different actions
    if action == "sync":
        username = os.getenv("LEETCODE_USERNAME")

        if not username:
            state["response"] = (
                "To sync your LeetCode progress, please set your LEETCODE_USERNAME in the .env file.\n\n"
                "You'll also need:\n"
                "- LEETCODE_SESSION (cookie from browser)\n"
                "- LEETCODE_CSRF_TOKEN (cookie from browser)\n\n"
                "To get these cookies:\n"
                "1. Log in to leetcode.com in your browser\n"
                "2. Open Developer Tools (F12)\n"
                "3. Go to Application/Storage > Cookies > https://leetcode.com\n"
                "4. Copy the values of LEETCODE_SESSION and csrftoken"
            )
        elif not client.is_authenticated():
            state["response"] = (
                "Authentication failed. Please ensure LEETCODE_SESSION and LEETCODE_CSRF_TOKEN "
                "are set correctly in your .env file."
            )
        else:
            tracker.sync_with_leetcode(client, username)
            stats = tracker.get_statistics()
            state["response"] = (
                f"Synced your LeetCode progress!\n\n"
                f"Total problems tracked: {stats['total_attempts']}\n"
                f"Solved: {stats['solved']}\n"
                f"Easy: {stats['by_difficulty'].get('Easy', 0)} | "
                f"Medium: {stats['by_difficulty'].get('Medium', 0)} | "
                f"Hard: {stats['by_difficulty'].get('Hard', 0)}"
            )

    elif action == "stats":
        stats = tracker.get_statistics()
        recent = tracker.get_recent_problems(5)

        response_text = (
            f"Your LeetCode Statistics:\n\n"
            f"Total problems tracked: {stats['total_attempts']}\n"
            f"Solved: {stats['solved']}\n\n"
            f"By Difficulty:\n"
            f"  Easy: {stats['by_difficulty'].get('Easy', 0)}\n"
            f"  Medium: {stats['by_difficulty'].get('Medium', 0)}\n"
            f"  Hard: {stats['by_difficulty'].get('Hard', 0)}\n"
        )

        if recent:
            response_text += "\nRecent Problems:\n"
            for i, prob in enumerate(recent, 1):
                response_text += f"{i}. {prob['title']} ({prob.get('difficulty', 'Unknown')}) - {prob.get('status', 'Unknown')}\n"

        state["response"] = response_text

    elif action == "log":
        # Use LLM to extract problem details from user input
        extract_prompt = """Extract the problem details from the user's message. Return a JSON-like response with:
- title: the problem name
- difficulty: Easy, Medium, or Hard (or Unknown if not mentioned)
- status: Solved, Attempted, or Review

Example input: "I solved Two Sum, it was easy"
Example output: {"title": "Two Sum", "difficulty": "Easy", "status": "Solved"}"""

        extract_messages = [
            SystemMessage(content=extract_prompt),
            HumanMessage(content=state["user_input"])
        ]

        llm_extract = ChatGroq(
            model="llama-3.1-8b-instant",
            api_key=os.getenv("GROQ_API_KEY"),
            temperature=0.3
        )

        extract_response = llm_extract.invoke(extract_messages)

        # Simple parsing (in production, use json.loads)
        # For now, provide a helpful response
        state["response"] = (
            "To log a problem, please provide details in this format:\n"
            "Problem: [Name]\n"
            "Difficulty: [Easy/Medium/Hard]\n"
            "Status: [Solved/Attempted/Review]\n\n"
            "Or use the sync feature to automatically track your LeetCode progress!"
        )

    elif action == "plan":
        # Use LLM to provide personalized recommendations based on user's request
        plan_llm = ChatGroq(
            model="llama-3.1-8b-instant",
            api_key=os.getenv("GROQ_API_KEY"),
            temperature=0.7
        )

        # Get recent problems to provide context
        recent = tracker.get_recent_problems(5)
        recent_titles = [p['title'] for p in recent] if recent else []

        plan_prompt = f"""You are a LeetCode study coach. The user wants to plan which problems to solve next.

User's request: {state["user_input"]}

Recent problems they've solved: {', '.join(recent_titles) if recent_titles else 'None yet'}

Provide a helpful, encouraging response that:
1. Acknowledges the specific problems they mentioned
2. Explains why these problems are good choices (patterns, difficulty progression, etc.)
3. Suggests the order to tackle them
4. Gives brief tips or patterns to watch for
5. Encourages them to get started

Keep it concise and motivating (3-5 sentences)."""

        plan_messages = [
            SystemMessage(content=plan_prompt),
            HumanMessage(content=state["user_input"])
        ]

        plan_response = plan_llm.invoke(plan_messages)
        state["response"] = plan_response.content

    else:  # help
        state["response"] = (
            "LeetCode Features Available:\n\n"
            "1. Sync Progress - 'sync my leetcode' or 'update my progress'\n"
            "   Automatically fetch your recent submissions from LeetCode\n\n"
            "2. View Stats - 'show my stats' or 'how many problems have I solved'\n"
            "   See your problem-solving statistics\n\n"
            "3. Plan Next Problems - 'I want to do [problem names]' or 'recommend problems'\n"
            "   Get guidance on which problems to tackle next\n\n"
            "4. Manual Logging - 'I solved [problem name]'\n"
            "   Log problems manually (coming soon)\n\n"
            "To get started with sync:\n"
            "- Add LEETCODE_USERNAME to your .env file\n"
            "- Add LEETCODE_SESSION and LEETCODE_CSRF_TOKEN (get from browser cookies)"
        )

    return state
