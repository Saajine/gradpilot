"""
Email Parser for Job Applications
Extracts job application data from Gmail/Outlook/Microsoft 365
Supports both basic authentication and OAuth2
"""

import imaplib
import email
from email.header import decode_header
from datetime import datetime
import re
from typing import List, Dict
import os
from oauth2_email import OAuth2EmailClient


class EmailJobParser:
    """Parse job application emails from Gmail/Outlook"""

    def __init__(self, email_address: str = None, password: str = None):
        """
        Initialize email parser.

        Args:
            email_address: Your email address
            password: App-specific password (for Gmail) or regular password
        """
        self.email_address = email_address or os.getenv("EMAIL_ADDRESS")
        self.password = password or os.getenv("EMAIL_PASSWORD")
        self.imap_server = "imap.gmail.com"  # Default to Gmail

        # Detect email provider
        if self.email_address:
            if "outlook" in self.email_address or "hotmail" in self.email_address:
                self.imap_server = "outlook.office365.com"
            elif "yahoo" in self.email_address:
                self.imap_server = "imap.mail.yahoo.com"
            elif "wisc.edu" in self.email_address:
                # University of Wisconsin uses wiscmail
                self.imap_server = "wiscmail.wisc.edu"
            elif ".edu" in self.email_address:
                # Most universities use Office 365 now
                self.imap_server = "outlook.office365.com"

    def connect(self):
        """Connect to email server using basic auth or OAuth2"""
        # Try OAuth2 first (for Microsoft 365 / UW-Madison)
        if self._try_oauth2_connect():
            return True

        # Fallback to basic authentication
        try:
            self.mail = imaplib.IMAP4_SSL(self.imap_server)
            self.mail.login(self.email_address, self.password)
            return True
        except Exception as e:
            print(f"Failed to connect to email: {e}")
            return False

    def _try_oauth2_connect(self) -> bool:
        """Try to connect using OAuth2 (for Microsoft 365)"""
        try:
            oauth_client = OAuth2EmailClient(self.email_address)

            if not oauth_client.is_configured():
                return False  # OAuth2 not configured, will try basic auth

            if oauth_client.connect():
                self.mail = oauth_client.mail
                print("✓ Connected using OAuth2")
                return True

            return False
        except Exception as e:
            print(f"OAuth2 connection attempt failed: {e}")
            return False

    def extract_company_name(self, subject: str, body: str) -> str:
        """Extract company name from email"""
        # Common patterns in job application emails
        patterns = [
            r"(?:from|at|with)\s+([A-Z][A-Za-z\s&]+?)(?:\s+for|\s+regarding|\s+-)",
            r"application.*?(?:to|at)\s+([A-Z][A-Za-z\s&]+)",
            r"([A-Z][A-Za-z\s&]+?)\s+(?:Application|application)",
        ]

        for pattern in patterns:
            match = re.search(pattern, subject + " " + body)
            if match:
                company = match.group(1).strip()
                # Clean up common words
                company = re.sub(r"\s+(job|position|role|team).*", "", company, flags=re.IGNORECASE)
                return company

        return "Unknown Company"

    def extract_position(self, subject: str, body: str) -> str:
        """Extract job position from email"""
        patterns = [
            r"(?:for\s+the\s+)?([\w\s]+?)\s+(?:position|role)",
            r"application.*?for\s+([\w\s]+?)(?:\s+at|\s+-)",
            r"(Software Engineer|Backend Engineer|Frontend Engineer|Full Stack|Data Scientist)",
        ]

        for pattern in patterns:
            match = re.search(pattern, subject + " " + body, re.IGNORECASE)
            if match:
                return match.group(1).strip()

        return "Software Engineer"  # Default

    def parse_job_applications(self, days_back: int = 180) -> List[Dict]:
        """
        Parse job application emails.

        Args:
            days_back: Number of days to look back (default: 180 = 6 months)

        Returns:
            List of job application dictionaries
        """
        if not self.connect():
            return []

        applications = []

        try:
            # Select inbox
            self.mail.select("inbox")

            # Search for job application related emails
            search_keywords = [
                "application received",
                "thank you for applying",
                "application confirmation",
                "submitted application",
                "greenhouse",
                "lever",
                "workday",
                "online assessment",
                "OA"
            ]

            all_emails = set()

            for keyword in search_keywords:
                # Search for emails containing keyword
                _, messages = self.mail.search(None, f'BODY "{keyword}"')

                for num in messages[0].split():
                    all_emails.add(num)

            # Process each email
            for email_id in list(all_emails)[:100]:  # Limit to 100 most recent
                _, msg_data = self.mail.fetch(email_id, "(RFC822)")

                for response_part in msg_data:
                    if isinstance(response_part, tuple):
                        msg = email.message_from_bytes(response_part[1])

                        # Get subject
                        subject = decode_header(msg["Subject"])[0][0]
                        if isinstance(subject, bytes):
                            subject = subject.decode()

                        # Get date
                        date_str = msg.get("Date")
                        try:
                            email_date = email.utils.parsedate_to_datetime(date_str)
                        except:
                            email_date = datetime.now()

                        # Get body
                        body = ""
                        if msg.is_multipart():
                            for part in msg.walk():
                                if part.get_content_type() == "text/plain":
                                    try:
                                        body = part.get_payload(decode=True).decode()
                                    except:
                                        pass
                        else:
                            try:
                                body = msg.get_payload(decode=True).decode()
                            except:
                                pass

                        # Extract information
                        company = self.extract_company_name(subject, body[:500])
                        position = self.extract_position(subject, body[:500])

                        # Determine status
                        status = "applied"
                        if any(word in body.lower() for word in ["rejected", "unfortunately", "not moving forward"]):
                            status = "rejected"
                        elif any(word in body.lower() for word in ["interview", "next steps", "schedule"]):
                            status = "interviewing"
                        elif any(word in body.lower() for word in ["offer", "congratulations", "welcome"]):
                            status = "offer"

                        applications.append({
                            "id": f"email_{len(applications)}",
                            "company": company,
                            "position": position,
                            "status": status,
                            "applied_date": email_date.isoformat(),
                            "response_date": email_date.isoformat() if status != "applied" else None,
                            "notes": f"Found via email: {subject[:50]}...",
                            "source": "email"
                        })

            self.mail.logout()

        except Exception as e:
            print(f"Error parsing emails: {e}")

        return applications

    def get_application_count(self) -> Dict[str, int]:
        """
        Get quick count of applications.

        Returns:
            Dictionary with counts by status
        """
        applications = self.parse_job_applications()

        return {
            "total": len(applications),
            "applied": sum(1 for a in applications if a["status"] == "applied"),
            "interviewing": sum(1 for a in applications if a["status"] == "interviewing"),
            "offer": sum(1 for a in applications if a["status"] == "offer"),
            "rejected": sum(1 for a in applications if a["status"] == "rejected"),
        }


# Simple IMAP-free version using search only
def parse_emails_simple(email_address: str, password: str) -> List[Dict]:
    """
    Simplified email parser that just counts applications.

    For demo purposes - returns sample data structure.
    To use real email, set EMAIL_ADDRESS and EMAIL_PASSWORD in .env
    """
    parser = EmailJobParser(email_address, password)

    if not parser.email_address or not parser.password:
        print("Email credentials not set. Using sample data.")
        return []

    return parser.parse_job_applications()
