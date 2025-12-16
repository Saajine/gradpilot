# LangGraph definition

from langgraph.graph import StateGraph, END
from agent.state import AgentState
from agent.nodes import classify_intent, handle_general, handle_leetcode


def route_intent(state: AgentState) -> str:
    """
    Route to the appropriate handler node based on classified intent.
    """
    intent = state.get("intent", "general")

    # Route to specific handlers based on intent
    if intent == "leetcode":
        return "leetcode_node"
    elif intent in ["prioritize", "applications", "email", "general"]:
        return "general_node"

    return "general_node"


def create_graph() -> StateGraph:
    """
    Create and compile the GradPilot agent graph.

    Flow:
    1. Start -> classifier (classify_intent)
    2. classifier -> route based on intent
    3. handler nodes -> END
    """
    workflow = StateGraph(AgentState)

    # Add nodes
    workflow.add_node("classifier", classify_intent)
    workflow.add_node("general_node", handle_general)
    workflow.add_node("leetcode_node", handle_leetcode)

    # Set entry point
    workflow.set_entry_point("classifier")

    # Add conditional routing from classifier to handlers
    workflow.add_conditional_edges(
        "classifier",
        route_intent,
        {
            "general_node": "general_node",
            "leetcode_node": "leetcode_node"
        }
    )

    # All handler nodes end after execution
    workflow.add_edge("general_node", END)
    workflow.add_edge("leetcode_node", END)

    # Compile the graph
    return workflow.compile()
