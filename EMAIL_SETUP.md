# Email Integration Setup - Job Applications Scanner

## Overview

Your app can automatically scan your email inbox for job application confirmations and extract:
- Company names
- Job positions
- Application dates
- Current status (applied, interviewing, rejected, offer)

This eliminates manual data entry!

---

## Setup Steps

### For Gmail Users (Recommended)

#### Step 1: Enable 2-Factor Authentication
1. Go to https://myaccount.google.com/security
2. Enable "2-Step Verification" if not already enabled

#### Step 2: Create App Password
1. Visit: https://myaccount.google.com/apppasswords
2. Select "Mail" and "Other (Custom name)"
3. Name it: "GradPilot"
4. Click "Generate"
5. **Copy the 16-character password** (you'll only see it once!)

#### Step 3: Add to .env File
Open `/Users/saajinesathappan/gradpilot/.env` and add:

```bash
EMAIL_ADDRESS=your.email@gmail.com
EMAIL_PASSWORD=your-16-char-app-password-here
```

Example:
```bash
EMAIL_ADDRESS=saajine@gmail.com
EMAIL_PASSWORD=abcd efgh ijkl mnop
```

---

### For Outlook/Hotmail Users

#### Step 1: Enable App Passwords
1. Go to https://account.microsoft.com/security
2. Go to "Advanced security options"
3. Under "App passwords", click "Create a new app password"

#### Step 2: Add to .env File
```bash
EMAIL_ADDRESS=your.email@outlook.com
EMAIL_PASSWORD=your-app-password-here
```

---

## How It Works

Once configured, the app will:

1. **Connect to your email** using IMAP (secure, read-only)
2. **Search for keywords** like:
   - "application received"
   - "thank you for applying"
   - "greenhouse"
   - "lever"
   - "workday"
   - "online assessment"
3. **Extract information**:
   - Company name
   - Position title
   - Application date
   - Status (based on email content)
4. **Store in your database** without duplicates

---

## Using the Email Scanner

### Method 1: Quick Actions Button (Coming Soon)
Click "Check Emails" in the Quick Actions tile

### Method 2: API Endpoint
```bash
curl -X POST http://localhost:8000/api/v1/applications/scan-email
```

### Method 3: Frontend Integration (Coming Soon)
A dedicated "Scan Email" button in the Applications tile

---

## What Emails Are Detected?

### ✅ Will Be Found:
- Greenhouse application confirmations
- Lever "Thank you for applying" emails
- Workday application receipts
- ATS (Applicant Tracking System) confirmations
- Interview scheduling emails
- Rejection emails
- Offer emails

### ❌ Won't Be Found:
- Job board alerts (LinkedIn, Indeed)
- Networking emails
- Recruiter cold outreach
- Company newsletters

---

## Privacy & Security

### Your Data is Safe:
- ✅ **Read-only access** - The app never sends emails
- ✅ **Local storage** - All data stays on your machine
- ✅ **App passwords** - Your main password is never used
- ✅ **No cloud sync** - Emails aren't uploaded anywhere
- ✅ **Revocable** - You can delete the app password anytime

### What Gets Stored:
- Company name
- Job position
- Application date
- Email subject (first 50 chars)
- Status (applied/interviewing/rejected/offer)

### What's NOT Stored:
- Full email content
- Personal information
- Passwords
- Other emails

---

## Troubleshooting

### Error: "Email credentials not configured"
- Make sure `.env` file exists in `/Users/saajinesathappan/gradpilot/`
- Check that `EMAIL_ADDRESS` and `EMAIL_PASSWORD` are set
- No spaces around the `=` sign

### Error: "Authentication failed"
- For Gmail: Make sure you're using an **App Password**, not your regular password
- For Outlook: Generate a new app password
- Check for typos in email address

### Error: "Connection timeout"
- Check your internet connection
- Some corporate networks block IMAP - try from home WiFi
- Firewall might be blocking port 993

### No Applications Found
- Check if you have job application emails in your inbox
- Try searching your inbox for "application received"
- Make sure emails are from the last 6 months
- Some companies use custom confirmation formats

---

## Advanced Configuration

### Change Search Date Range
Edit `backend/email_parser.py` line 124:
```python
def parse_job_applications(self, days_back: int = 180):  # 180 = 6 months
```

Change `180` to:
- `30` for last month
- `90` for last 3 months
- `365` for last year

### Add Custom Keywords
Edit `backend/email_parser.py` lines 140-150:
```python
search_keywords = [
    "application received",
    "thank you for applying",
    # Add your custom keywords here:
    "your custom keyword",
]
```

### Custom Company Extraction
Edit the `extract_company_name()` function to add patterns specific to your emails

---

## Example Output

After scanning, you might see:

```json
{
  "success": true,
  "applications_found": 47,
  "new_applications": 23,
  "message": "Found 47 applications in email, added 23 new ones"
}
```

The Applications tile will then show:
- Google - Software Engineer - Applied Dec 1
- Meta - Backend Engineer - Interviewing Dec 5
- Amazon - Full Stack Engineer - Applied Nov 28
- etc.

---

## Testing Without Email

If you don't want to set up email access yet, the app generates 6 months of sample data automatically! This includes:
- ~100-150 applications
- Realistic company names (Google, Meta, Amazon, etc.)
- Varying statuses
- Weekly breakdown

---

## Need Help?

1. Check the `.env.example` file for format
2. Make sure backend is running (`curl http://localhost:8000`)
3. Check backend logs: `cat /tmp/backend.log | tail -50`
4. Test email connection separately

---

## Next Steps

Once email is configured:
1. Restart the backend
2. Click "Scan Email" button (when available)
3. Or call the API endpoint
4. View your applications in the Applications tile
5. See weekly stats in the Weekly Progress tile

Your job search data will be automatically populated! 🎉
