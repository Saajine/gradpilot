# Email Setup for UW-Madison (@wisc.edu)

## Important: 2FA Issue

Your UW-Madison email has 2-Factor Authentication enabled, which prevents using your regular password with IMAP.

## Option 1: Create App Password (Recommended)

### Step 1: Check if UW-Madison Supports App Passwords

1. Go to: https://account.microsoft.com/security
2. Sign in with your `sathappan@wisc.edu` account
3. Look for "App passwords" under security options

### Step 2: Create App Password

If available:
1. Click "Create a new app password"
2. Name it: "GradPilot Email Scanner"
3. Copy the generated password (16 characters)
4. Update `.env` file:
   ```bash
   EMAIL_PASSWORD=your-app-password-here
   ```

## Option 2: OAuth2 Authentication (Advanced)

If app passwords aren't available, UW-Madison requires OAuth2:
- More complex setup
- Requires Microsoft Azure app registration
- Not practical for personal projects

## Option 3: Alternative - Manual Email Export

If IMAP access isn't available, you can:

1. **Use Gmail Forwarding** (if allowed):
   - Forward wisc.edu emails to a Gmail account
   - Use Gmail's app password instead

2. **Manual CSV Import** (simple):
   - Create a CSV file with your applications:
     ```csv
     company,position,date,status
     Google,Software Engineer,2024-11-20,applied
     Meta,Backend Engineer,2024-11-15,interviewing
     ```
   - Import via backend API

## Testing IMAP Access

Run this to test if IMAP works:

```bash
curl -X POST http://localhost:8000/api/v1/applications/scan-email
```

If you see "Invalid credentials", IMAP is blocked or requires app password.

## Workaround: Add Applications Manually

You can still use the app without email scanning:

1. Go to http://localhost:5173
2. Click on Applications tile
3. Add applications manually
4. Track your progress visually

The app works great without email integration - email scanning is just a convenience feature!

---

## UW-Madison IT Resources

- IT Help: https://it.wisc.edu/
- Email Settings: https://wiscmail.wisc.edu/
- IMAP Info: https://kb.wisc.edu/helpdesk/

If you need help with UW-Madison email settings, contact the DoIT Help Desk.
