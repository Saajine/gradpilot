# OAuth2 Quick Start - 5 Minutes Setup

## What You Need

1. Your UW-Madison email: `sathappan@wisc.edu`
2. Access to Azure Portal (https://portal.azure.com)
3. 5 minutes

---

## Step 1: Register App in Azure (2 minutes)

1. Go to: **https://portal.azure.com/**
2. Sign in with `sathappan@wisc.edu`
3. Search for **"App registrations"**
4. Click **"New registration"**
5. Fill in:
   - Name: `GradPilot`
   - Account type: `Accounts in this organizational directory only`
   - Redirect URI: `Web` → `http://localhost:8000/api/v1/auth/callback`
6. Click **"Register"**

## Step 2: Copy Credentials (1 minute)

You'll see your app page. Copy these 3 values:

1. **Application (client) ID**: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`
2. **Directory (tenant) ID**: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`
3. Create a secret:
   - Click **"Certificates & secrets"** → **"New client secret"**
   - Description: `GradPilot`
   - Expires: `24 months`
   - Click **"Add"**
   - **COPY THE VALUE** immediately (you can only see it once!)

## Step 3: Add Permissions (1 minute)

1. Click **"API permissions"**
2. Click **"Add a permission"** → **"Microsoft Graph"** → **"Delegated permissions"**
3. Search and check:
   - `Mail.Read`
   - `IMAP.AccessAsUser.All`
4. Click **"Add permissions"**

## Step 4: Update .env (30 seconds)

Add to `/Users/saajinesathappan/gradpilot/.env`:

```bash
AZURE_CLIENT_ID=your-client-id-here
AZURE_CLIENT_SECRET=your-secret-value-here
AZURE_TENANT_ID=your-tenant-id-here
```

**Example:**
```bash
AZURE_CLIENT_ID=12345678-1234-1234-1234-123456789abc
AZURE_CLIENT_SECRET=abc~123.def456_xyz789
AZURE_TENANT_ID=abcdefgh-abcd-abcd-abcd-abcdefghijkl
```

## Step 5: Authorize (30 seconds)

1. Visit: **http://localhost:8000/api/v1/auth/login**
2. Copy the authorization URL from the JSON response
3. Paste it in your browser
4. Sign in with UW-Madison credentials
5. Click **"Accept"**
6. Done! You'll see "Authorization Successful"

---

## Test It

```bash
curl -X POST http://localhost:8000/api/v1/applications/scan-email
```

You should see:
```json
{
  "success": true,
  "applications_found": X,
  "message": "Found X applications..."
}
```

---

## Troubleshooting

### "OAuth2 not configured"
- Check `.env` file has all 3 values
- Restart backend: `pkill -f uvicorn && uvicorn main:app --port 8000 &`

### "Authorization failed"
- Make sure redirect URI is exactly: `http://localhost:8000/api/v1/auth/callback`
- Check in Azure Portal → App registrations → Authentication

### "Token expired"
- Just visit http://localhost:8000/api/v1/auth/login again
- The app auto-refreshes tokens for 90 days!

---

## What Happens Next?

- Tokens are stored in: `backend/storage/oauth_tokens.json`
- Tokens auto-refresh for 90 days
- After 90 days, just re-authorize (takes 30 seconds)
- Your email is scanned securely using Microsoft's OAuth2

---

**Ready to go!** 🚀

For detailed guide, see `OAUTH2_SETUP.md`
