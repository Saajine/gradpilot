"""
OAuth2 Email Client for Microsoft 365 (UW-Madison)
Handles OAuth2 authentication and IMAP access with token refresh
"""

import imaplib
import json
import os
from pathlib import Path
from typing import Optional, Dict
import msal
import base64


class OAuth2EmailClient:
    """OAuth2-based email client for Microsoft 365"""

    def __init__(self, email_address: str = None):
        """
        Initialize OAuth2 email client.

        Args:
            email_address: Your email address (e.g., sathappan@wisc.edu)
        """
        self.email_address = email_address or os.getenv("EMAIL_ADDRESS")
        self.client_id = os.getenv("AZURE_CLIENT_ID")
        self.client_secret = os.getenv("AZURE_CLIENT_SECRET")
        self.tenant_id = os.getenv("AZURE_TENANT_ID")

        # Microsoft Graph scopes
        self.scopes = [
            "https://outlook.office365.com/IMAP.AccessAsUser.All",
            "https://outlook.office365.com/Mail.Read",
            "offline_access",  # For refresh token
        ]

        # Token storage
        self.token_file = Path(__file__).parent / "storage" / "oauth_tokens.json"
        self.token_file.parent.mkdir(exist_ok=True)

        # IMAP server for UW-Madison
        self.imap_server = "outlook.office365.com"
        self.imap_port = 993

        # MSAL app
        self.app = None
        if self.client_id and self.client_secret and self.tenant_id:
            self.app = msal.ConfidentialClientApplication(
                client_id=self.client_id,
                client_credential=self.client_secret,
                authority=f"https://login.microsoftonline.com/{self.tenant_id}",
            )

    def is_configured(self) -> bool:
        """Check if OAuth2 credentials are configured"""
        return all([self.client_id, self.client_secret, self.tenant_id, self.email_address])

    def get_authorization_url(self) -> str:
        """
        Get the authorization URL for the user to visit.

        Returns:
            Authorization URL string
        """
        if not self.app:
            raise ValueError("OAuth2 not configured. Set AZURE_CLIENT_ID, AZURE_CLIENT_SECRET, AZURE_TENANT_ID in .env")

        # Generate authorization URL
        auth_url = self.app.get_authorization_request_url(
            scopes=self.scopes,
            redirect_uri="http://localhost:8000/api/v1/auth/callback",
        )

        return auth_url

    def acquire_token_by_authorization_code(self, code: str, redirect_uri: str) -> Dict:
        """
        Exchange authorization code for access token.

        Args:
            code: Authorization code from redirect
            redirect_uri: Redirect URI used in authorization request

        Returns:
            Token response dictionary
        """
        if not self.app:
            raise ValueError("OAuth2 not configured")

        result = self.app.acquire_token_by_authorization_code(
            code=code,
            scopes=self.scopes,
            redirect_uri=redirect_uri,
        )

        if "error" in result:
            raise Exception(f"Token acquisition failed: {result.get('error_description', result['error'])}")

        # Save tokens
        self._save_tokens(result)

        return result

    def get_access_token(self) -> Optional[str]:
        """
        Get valid access token (refresh if needed).

        Returns:
            Access token string or None if not authenticated
        """
        if not self.app:
            return None

        # Try to load cached tokens
        tokens = self._load_tokens()

        if not tokens:
            return None

        # Try to get token from cache
        accounts = self.app.get_accounts()

        if accounts:
            # Try silent token acquisition
            result = self.app.acquire_token_silent(scopes=self.scopes, account=accounts[0])

            if result and "access_token" in result:
                self._save_tokens(result)
                return result["access_token"]

        # Try to refresh using refresh token
        if "refresh_token" in tokens:
            result = self.app.acquire_token_by_refresh_token(
                refresh_token=tokens["refresh_token"],
                scopes=self.scopes,
            )

            if result and "access_token" in result:
                self._save_tokens(result)
                return result["access_token"]

        return None

    def connect(self) -> bool:
        """
        Connect to IMAP server using OAuth2.

        Returns:
            True if connection successful, False otherwise
        """
        access_token = self.get_access_token()

        if not access_token:
            print("No valid access token. Please authorize the app first.")
            return False

        try:
            # Connect to IMAP server
            self.mail = imaplib.IMAP4_SSL(self.imap_server, self.imap_port)

            # Authenticate using OAuth2
            auth_string = self._generate_oauth2_string(access_token)
            self.mail.authenticate("XOAUTH2", lambda x: auth_string)

            return True

        except Exception as e:
            print(f"OAuth2 IMAP connection failed: {e}")
            return False

    def _generate_oauth2_string(self, access_token: str) -> bytes:
        """
        Generate OAuth2 authentication string for IMAP.

        Args:
            access_token: Access token

        Returns:
            Base64-encoded auth string
        """
        auth_string = f"user={self.email_address}\x01auth=Bearer {access_token}\x01\x01"
        return auth_string.encode("utf-8")

    def _save_tokens(self, tokens: Dict):
        """Save tokens to file"""
        with open(self.token_file, "w") as f:
            json.dump(tokens, f, indent=2)

    def _load_tokens(self) -> Optional[Dict]:
        """Load tokens from file"""
        if not self.token_file.exists():
            return None

        try:
            with open(self.token_file, "r") as f:
                return json.load(f)
        except:
            return None

    def logout(self):
        """Logout from IMAP"""
        if hasattr(self, "mail"):
            try:
                self.mail.logout()
            except:
                pass


# Convenience function for backward compatibility
def create_oauth2_client() -> OAuth2EmailClient:
    """Create OAuth2 email client"""
    return OAuth2EmailClient()
