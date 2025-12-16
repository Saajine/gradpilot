from typing import TypedDict, Literal


class AgentState(TypedDict):
    user_input: str
    intent: Literal["prioritize", "leetcode", "applications", "email", "general"]
    response: str
    messages: list
