# OAuth2 Email Setup for UW-Madison

This guide will help you set up OAuth2 authentication to access your UW-Madison email from GradPilot.

## Why OAuth2?

UW-Madison requires OAuth2 (Modern Authentication) for email access. Basic password authentication is disabled for security.

---

## Step 1: Register App in Azure AD

You need to register an application in Microsoft Azure to get OAuth2 credentials.

### 1.1: Access Azure Portal

1. Go to: https://portal.azure.com/
2. Sign in with your **sathappan@wisc.edu** account
3. If you don't have access, you may need to request it from UW-Madison IT

### 1.2: Create App Registration

1. In Azure Portal, search for **"App registrations"**
2. Click **"New registration"**
3. Fill in the details:
   - **Name**: `GradPilot Email Scanner`
   - **Supported account types**: Select **"Accounts in this organizational directory only (UW-Madison only)"**
   - **Redirect URI**:
     - Platform: `Web`
     - URI: `http://localhost:8000/api/v1/auth/callback`
4. Click **"Register"**

### 1.3: Get Application Credentials

After registration, you'll see your app details:

1. Copy the **Application (client) ID** - looks like: `12345678-1234-1234-1234-123456789abc`
2. Copy the **Directory (tenant) ID** - looks like: `abcdefgh-abcd-abcd-abcd-abcdefghijkl`
3. Keep these safe - you'll need them later!

### 1.4: Create Client Secret

1. In your app registration, go to **"Certificates & secrets"**
2. Click **"New client secret"**
3. Description: `GradPilot Secret`
4. Expires: Select `24 months`
5. Click **"Add"**
6. **IMPORTANT**: Copy the **Value** immediately - you can only see it once!
   - It looks like: `abc123def456~xyz789`

### 1.5: Add API Permissions

1. Go to **"API permissions"**
2. Click **"Add a permission"**
3. Select **"Microsoft Graph"**
4. Choose **"Delegated permissions"**
5. Search for and add these permissions:
   - `Mail.Read` - Read your mail
   - `User.Read` - Read your profile
6. Click **"Add permissions"**
7. Click **"Grant admin consent for UW-Madison"** (if you have admin rights)
   - If you don't have admin rights, skip this - you'll grant consent during first login

---

## Step 2: Configure GradPilot

### 2.1: Update .env File

Open `/Users/saajinesathappan/gradpilot/.env` and add:

```bash
# OAuth2 Configuration for UW-Madison Email
AZURE_CLIENT_ID=your-application-client-id-here
AZURE_CLIENT_SECRET=your-client-secret-value-here
AZURE_TENANT_ID=your-directory-tenant-id-here

# Your email address
EMAIL_ADDRESS=sathappan@wisc.edu
```

**Replace** the placeholder values with:
- `AZURE_CLIENT_ID`: Application (client) ID from Step 1.3
- `AZURE_CLIENT_SECRET`: Client secret value from Step 1.4
- `AZURE_TENANT_ID`: Directory (tenant) ID from Step 1.3

### 2.2: Example .env

```bash
AZURE_CLIENT_ID=12345678-1234-1234-1234-123456789abc
AZURE_CLIENT_SECRET=abc123def456~xyz789.mno012pqr345
AZURE_TENANT_ID=abcdefgh-abcd-abcd-abcd-abcdefghijkl
EMAIL_ADDRESS=sathappan@wisc.edu
```

---

## Step 3: Authorize the App

### 3.1: Start Authorization Flow

1. Make sure your backend is running:
   ```bash
   curl http://localhost:8000
   ```

2. Visit the authorization URL:
   ```bash
   curl http://localhost:8000/api/v1/auth/login
   ```

3. This will return a URL - **copy it and open in your browser**

### 3.2: Grant Permissions

1. You'll be redirected to Microsoft login
2. Sign in with **sathappan@wisc.edu**
3. Review the permissions:
   - ✓ Read your mail
   - ✓ Read your profile
4. Click **"Accept"**

### 3.3: Complete Authorization

1. You'll be redirected back to `http://localhost:8000/api/v1/auth/callback`
2. You should see: **"Authorization successful! You can close this window."**
3. Your OAuth2 token is now saved!

---

## Step 4: Test Email Connection

### 4.1: Test via API

```bash
curl -X POST http://localhost:8000/api/v1/applications/scan-email
```

You should see:
```json
{
  "success": true,
  "applications_found": X,
  "new_applications": Y,
  "message": "Found X applications..."
}
```

### 4.2: Test via Frontend

1. Go to http://localhost:5173
2. Click **"Check Emails"** in Quick Actions
3. Watch for success message!

---

## Troubleshooting

### Error: "AADSTS50011: No reply address is registered"

**Solution**: Add the redirect URI in Azure:
1. Azure Portal → App registrations → Your app
2. Authentication → Add a platform → Web
3. Redirect URI: `http://localhost:8000/api/v1/auth/callback`
4. Save

### Error: "AADSTS65001: User consent required"

**Solution**: Grant admin consent:
1. Azure Portal → App registrations → API permissions
2. Click "Grant admin consent for UW-Madison"

### Error: "Token expired"

**Solution**: Re-authorize:
```bash
curl http://localhost:8000/api/v1/auth/login
```
Then follow the authorization flow again.

### Error: "Application with identifier was not found"

**Solution**: Check your `.env` file:
- Make sure `AZURE_CLIENT_ID` is correct
- Make sure `AZURE_TENANT_ID` is correct

---

## Token Refresh

OAuth2 tokens expire after 1 hour, but the app automatically refreshes them using the refresh token (valid for 90 days).

If the refresh token expires:
1. You'll see "Authentication failed" errors
2. Re-run the authorization flow (Step 3)

---

## Security Notes

✅ **Secure**:
- OAuth2 is the most secure method (recommended by Microsoft)
- Your password is never stored
- You can revoke access anytime in Azure Portal

✅ **Private**:
- All tokens stored locally in `/Users/saajinesathappan/gradpilot/backend/storage/oauth_tokens.json`
- No data sent to external servers
- Read-only access to your email

✅ **Revocable**:
- Revoke access: Azure Portal → App registrations → Your app → Delete
- Or: Azure Portal → Enterprise applications → Your app → Delete

---

## Alternative: Use Gmail Forwarding (Easier)

If OAuth2 setup is too complex, you can:

1. Forward UW-Madison emails to Gmail
2. Use Gmail app password (simpler setup)
3. See `EMAIL_SETUP.md` for Gmail instructions

---

## Need Help?

- **UW-Madison IT**: https://it.wisc.edu/
- **Azure AD Support**: https://portal.azure.com/#blade/Microsoft_Azure_Support
- **Microsoft Graph Docs**: https://learn.microsoft.com/en-us/graph/

---

**Built with Claude Code** 🤖
