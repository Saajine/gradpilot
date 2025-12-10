# LeetCode Integration Setup Guide

This guide will help you set up LeetCode progress tracking in GradPilot.

## Features

- **Sync Progress**: Automatically fetch your recent LeetCode submissions
- **View Statistics**: See your problem-solving stats (total, by difficulty, recent problems)
- **Track Progress**: Keep a local log of all your LeetCode practice

## Setup Instructions

### Step 1: Get Your LeetCode Cookies

1. **Log in to LeetCode** at [leetcode.com](https://leetcode.com)

2. **Open Developer Tools**:
   - Chrome/Edge: Press `F12` or right-click and select "Inspect"
   - Firefox: Press `F12` or right-click and select "Inspect Element"
   - Safari: Enable Developer Menu in Preferences, then press `Cmd+Option+I`

3. **Navigate to Cookies**:
   - Chrome/Edge: Click "Application" tab > Cookies > https://leetcode.com
   - Firefox: Click "Storage" tab > Cookies > https://leetcode.com
   - Safari: Click "Storage" tab > Cookies > leetcode.com

4. **Copy Cookie Values**:
   - Find `LEETCODE_SESSION` and copy its value
   - Find `csrftoken` and copy its value

### Step 2: Update Your .env File

Open your `.env` file and add the following:

```env
# LeetCode Integration
LEETCODE_USERNAME=your_leetcode_username
LEETCODE_SESSION=paste_your_leetcode_session_here
LEETCODE_CSRF_TOKEN=paste_your_csrftoken_here
```

Replace:
- `your_leetcode_username` with your LeetCode username
- `paste_your_leetcode_session_here` with the LEETCODE_SESSION cookie value
- `paste_your_csrftoken_here` with the csrftoken cookie value

### Step 3: Test the Integration

Run GradPilot:

```bash
python main.py
```

Try these commands:
- "sync my leetcode" - Syncs your recent submissions
- "show my leetcode stats" - Displays your statistics
- "help with leetcode" - Shows available LeetCode features

## Example Usage

```
You: sync my leetcode

GradPilot: Synced your LeetCode progress!

Total problems tracked: 45
Solved: 42
Easy: 15 | Medium: 22 | Hard: 5
```

```
You: show my stats

GradPilot: Your LeetCode Statistics:

Total problems tracked: 45
Solved: 42

By Difficulty:
  Easy: 15
  Medium: 22
  Hard: 5

Recent Problems:
1. Two Sum (Easy) - Solved
2. Add Two Numbers (Medium) - Solved
3. Longest Substring Without Repeating Characters (Medium) - Solved
...
```

## Troubleshooting

### Authentication Failed

If you get an authentication error:

1. **Check cookie expiration**: LeetCode cookies expire periodically. Get fresh cookies from your browser.
2. **Verify cookie values**: Make sure you copied the complete values without extra spaces
3. **Check username**: Ensure your LEETCODE_USERNAME matches your actual LeetCode username

### No Submissions Found

If the sync doesn't find any submissions:

1. **Check your username**: Make sure LEETCODE_USERNAME is correct
2. **Solve a problem**: Try solving at least one problem on LeetCode first
3. **Public profile**: Some data may require your profile to be public

### GraphQL Errors

If you see GraphQL error messages:

1. **Update cookies**: Your session may have expired
2. **Check LeetCode status**: Visit leetcode.com to ensure the site is working
3. **Try again later**: LeetCode's API may be experiencing issues

## Data Storage

Your LeetCode progress is stored locally in:
```
storage/leetcode.json
```

This file contains all tracked problems with timestamps, difficulty levels, and notes.

## Privacy & Security

- Your cookies are stored locally in the `.env` file
- Make sure `.env` is in your `.gitignore` to avoid committing credentials
- LeetCode cookies can access your account - keep them secure
- You can regenerate cookies by logging out and back in to LeetCode

## Advanced Usage

### Manual Problem Logging (Coming Soon)

You'll be able to manually log problems:

```
You: I solved Two Sum, it was easy

GradPilot: Logged Two Sum (Easy) as Solved!
```

### Custom Analytics (Future)

Planned features:
- Weekly/monthly progress reports
- Problem recommendation based on weak areas
- Study streak tracking
- Company-tagged problem tracking
