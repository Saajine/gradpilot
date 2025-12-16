"""LeetCode API Client with authentication and progress tracking."""

import os
import json
import requests
from datetime import datetime
from typing import Dict, List, Optional
from dotenv import load_dotenv

load_dotenv()


class LeetCodeClient:
    """
    Client for interacting with LeetCode's GraphQL API.
    Handles authentication and fetching user progress data.
    """

    GRAPHQL_URL = "https://leetcode.com/graphql"

    def __init__(self, session_token: Optional[str] = None, csrf_token: Optional[str] = None):
        """
        Initialize LeetCode client with authentication tokens.

        Args:
            session_token: LEETCODE_SESSION cookie value (from browser or env)
            csrf_token: csrftoken cookie value (from browser or env)
        """
        self.session_token = session_token or os.getenv("LEETCODE_SESSION")
        self.csrf_token = csrf_token or os.getenv("LEETCODE_CSRF_TOKEN")
        self.session = requests.Session()

        if self.session_token and self.csrf_token:
            self.session.cookies.set("LEETCODE_SESSION", self.session_token)
            self.session.cookies.set("csrftoken", self.csrf_token)
            self.session.headers.update({
                "x-csrftoken": self.csrf_token,
                "Referer": "https://leetcode.com"
            })

    def is_authenticated(self) -> bool:
        """Check if the client is authenticated."""
        return bool(self.session_token and self.csrf_token)

    def get_user_profile(self, username: str) -> Optional[Dict]:
        """
        Fetch user profile data including solved problems count.

        Args:
            username: LeetCode username

        Returns:
            Dictionary with user profile data or None if failed
        """
        query = """
        query getUserProfile($username: String!) {
            matchedUser(username: $username) {
                username
                profile {
                    realName
                    ranking
                }
                submitStats {
                    acSubmissionNum {
                        difficulty
                        count
                    }
                }
            }
        }
        """

        variables = {"username": username}

        try:
            response = self.session.post(
                self.GRAPHQL_URL,
                json={"query": query, "variables": variables}
            )
            response.raise_for_status()
            data = response.json()

            if "errors" in data:
                print(f"GraphQL Error: {data['errors']}")
                return None

            return data.get("data", {}).get("matchedUser")
        except Exception as e:
            print(f"Error fetching user profile: {e}")
            return None

    def get_recent_submissions(self, username: str, limit: int = 20) -> Optional[List[Dict]]:
        """
        Fetch user's recent submission history.

        Args:
            username: LeetCode username
            limit: Number of recent submissions to fetch

        Returns:
            List of submission dictionaries or None if failed
        """
        query = """
        query getRecentSubmissions($username: String!, $limit: Int!) {
            recentSubmissionList(username: $username, limit: $limit) {
                title
                titleSlug
                timestamp
                statusDisplay
                lang
            }
        }
        """

        variables = {"username": username, "limit": limit}

        try:
            response = self.session.post(
                self.GRAPHQL_URL,
                json={"query": query, "variables": variables}
            )
            response.raise_for_status()
            data = response.json()

            if "errors" in data:
                print(f"GraphQL Error: {data['errors']}")
                return None

            return data.get("data", {}).get("recentSubmissionList", [])
        except Exception as e:
            print(f"Error fetching recent submissions: {e}")
            return None

    def get_solved_problems(self, username: str) -> Optional[Dict]:
        """
        Fetch detailed statistics about solved problems.

        Args:
            username: LeetCode username

        Returns:
            Dictionary with problem solving statistics
        """
        query = """
        query getUserStats($username: String!) {
            matchedUser(username: $username) {
                submitStats {
                    acSubmissionNum {
                        difficulty
                        count
                        submissions
                    }
                }
                problemsSolvedBeatsStats {
                    difficulty
                    percentage
                }
            }
        }
        """

        variables = {"username": username}

        try:
            response = self.session.post(
                self.GRAPHQL_URL,
                json={"query": query, "variables": variables}
            )
            response.raise_for_status()
            data = response.json()

            if "errors" in data:
                print(f"GraphQL Error: {data['errors']}")
                return None

            return data.get("data", {}).get("matchedUser")
        except Exception as e:
            print(f"Error fetching solved problems: {e}")
            return None


class LeetCodeTracker:
    """
    Tracks LeetCode progress locally and provides analytics.
    """

    def __init__(self, storage_path: str = "storage/leetcode.json"):
        """
        Initialize tracker with storage path.

        Args:
            storage_path: Path to JSON file for storing progress data
        """
        self.storage_path = storage_path
        self.data = self._load_data()

    def _load_data(self) -> List[Dict]:
        """Load existing progress data from storage."""
        try:
            if os.path.exists(self.storage_path):
                with open(self.storage_path, 'r') as f:
                    return json.load(f)
        except Exception as e:
            print(f"Error loading data: {e}")
        return []

    def _save_data(self):
        """Save progress data to storage."""
        try:
            os.makedirs(os.path.dirname(self.storage_path), exist_ok=True)
            with open(self.storage_path, 'w') as f:
                json.dump(self.data, f, indent=2)
        except Exception as e:
            print(f"Error saving data: {e}")

    def log_problem(self, title: str, difficulty: str, status: str, notes: str = ""):
        """
        Log a LeetCode problem attempt.

        Args:
            title: Problem title
            difficulty: Problem difficulty (Easy/Medium/Hard)
            status: Completion status (Solved/Attempted/Review)
            notes: Optional notes about the problem
        """
        entry = {
            "title": title,
            "difficulty": difficulty,
            "status": status,
            "notes": notes,
            "timestamp": datetime.now().isoformat()
        }

        self.data.append(entry)
        self._save_data()

    def sync_with_leetcode(self, client: LeetCodeClient, username: str):
        """
        Sync local progress with LeetCode account data.

        Args:
            client: Authenticated LeetCodeClient instance
            username: LeetCode username
        """
        if not client.is_authenticated():
            print("Client is not authenticated. Skipping sync.")
            return

        # Fetch recent submissions
        submissions = client.get_recent_submissions(username, limit=50)
        if not submissions:
            print("No submissions found or error occurred.")
            return

        # Get existing problem titles to avoid duplicates
        existing_titles = {entry.get("title") for entry in self.data}

        # Add new submissions
        new_count = 0
        for sub in submissions:
            if sub["title"] not in existing_titles and sub["statusDisplay"] == "Accepted":
                # Infer difficulty from problem (would need another API call for accurate data)
                entry = {
                    "title": sub["title"],
                    "difficulty": "Unknown",  # Would need additional API call
                    "status": "Solved",
                    "notes": f"Solved in {sub['lang']}",
                    "timestamp": datetime.fromtimestamp(int(sub["timestamp"])).isoformat()
                }
                self.data.append(entry)
                existing_titles.add(sub["title"])
                new_count += 1

        if new_count > 0:
            self._save_data()
            print(f"Synced {new_count} new problems from LeetCode.")
        else:
            print("No new problems to sync.")

    def get_statistics(self) -> Dict:
        """
        Get statistics about tracked progress.

        Returns:
            Dictionary with statistics
        """
        total = len(self.data)
        solved = sum(1 for entry in self.data if entry.get("status") == "Solved")

        difficulty_count = {"Easy": 0, "Medium": 0, "Hard": 0, "Unknown": 0}
        for entry in self.data:
            diff = entry.get("difficulty", "Unknown")
            difficulty_count[diff] = difficulty_count.get(diff, 0) + 1

        return {
            "total_attempts": total,
            "solved": solved,
            "by_difficulty": difficulty_count
        }

    def get_recent_problems(self, limit: int = 10) -> List[Dict]:
        """
        Get most recent problem attempts.

        Args:
            limit: Number of recent problems to return

        Returns:
            List of recent problem entries
        """
        return sorted(
            self.data,
            key=lambda x: x.get("timestamp", ""),
            reverse=True
        )[:limit]

    def get_all_problems(self) -> List[Dict]:
        """
        Get all tracked problems.

        Returns:
            List of all problem entries
        """
        return self.data
