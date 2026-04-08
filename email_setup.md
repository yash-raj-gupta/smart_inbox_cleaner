# Smart Inbox Cleaner - Production Setup Guide

This guide covers everything you need to set up and run the Smart Inbox Cleaner application in production.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Google Cloud Setup](#google-cloud-setup)
3. [Supabase Setup](#supabase-setup)
4. [AI Provider Setup](#ai-provider-setup)
5. [Environment Configuration](#environment-configuration)
6. [Application Deployment](#application-deployment)
7. [Cron Job Configuration](#cron-job-configuration)
8. [Monitoring & Maintenance](#monitoring--maintenance)
9. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before you begin, ensure you have:

- Node.js 18+ installed locally
- A Vercel account (for deployment)
- A Supabase account (for database)
- A Google account (for Gmail API)
- An AI provider API key (OpenAI, Anthropic, etc.)

---

## Google Cloud Setup

### Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Name your project (e.g., "smart-inbox-cleaner")
4. Click "Create"

### Step 2: Enable Gmail API

1. Navigate to "APIs & Services" → "Library"
2. Search for "Gmail API"
3. Click on "Gmail API" and click "Enable"
4. Also enable "Google People API" for profile information

### Step 3: Configure OAuth Consent Screen

1. Go to "APIs & Services" → "OAuth consent screen"
2. Select "External" user type (for personal use) or "Internal" (if using Google Workspace)
3. Click "Create"
4. Fill in required fields:
   - **App name**: Smart Inbox Cleaner
   - **User support email**: Your email
   - **Developer contact information**: Your email
5. Click "Save and Continue"
6. On "Scopes" page, click "Add or Remove Scopes"
7. Add the following scopes:
   - `https://www.googleapis.com/auth/gmail.readonly` (View your email messages)
   - `https://www.googleapis.com/auth/userinfo.email` (See your primary Google Account email address)
8. Click "Update" then "Save and Continue"
9. On "Test users" page, click "Add Users"
10. Add your Gmail address
11. Click "Save and Continue"

### Step 4: Create OAuth Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. Select "Web application"
4. Name: "Smart Inbox Cleaner Web Client"
5. Under "Authorized redirect URIs", add:
   - Local development: `http://localhost:3000/api/auth/google/callback`
   - Production: `https://your-domain.com/api/auth/google/callback`
6. Click "Create"
7. **IMPORTANT**: Save the Client ID and Client Secret

### Step 5: Publish Your App (Optional but Recommended)

If you want to use this beyond test mode:
1. Go back to "OAuth consent screen"
2. Click "Publish App"
3. Complete the verification process if prompted

---

## Supabase Setup

### Step 1: Create Supabase Project

1. Go to [Supabase](https://supabase.com/) and sign up/log in
2. Click "New Project"
3. Choose your organization
4. Name: "smart-inbox-cleaner"
5. Select a region close to your users
6. Choose a strong database password (save this!)
7. Click "Create new project"

### Step 2: Run Database Schema

1. Once the project is created, go to the SQL Editor
2. Click "New query"
3. Copy the entire contents of `supabase/schema.sql` from this repository
4. Paste it into the SQL editor
5. Click "Run"
6. Verify all tables are created under "Database" → "Tables"

### Step 3: Get Connection Details

1. Go to Project Settings (gear icon) → Database
2. Under "Connection string", copy the URI
3. Format: `postgresql://postgres:[PASSWORD]@[HOST]:[PORT]/postgres`
4. Also note your "Service role key" from Project Settings → API

---

## AI Provider Setup

You need an AI provider for email classification and summarization. Here are the most popular options:

### Option A: OpenAI (Recommended for GPT-4)

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up/login
3. Go to "API Keys" section
4. Click "Create new secret key"
5. Name it "Smart Inbox Cleaner"
6. Copy the key immediately (you won't see it again)
7. Get your API endpoint: `https://api.openai.com/v1/chat/completions`
8. Recommended model: `gpt-4o-mini` or `gpt-4o`

### Option B: Anthropic Claude

1. Go to [Anthropic Console](https://console.anthropic.com/)
2. Sign up/login
3. Go to "API Keys"
4. Create a new API key
5. Copy the key
6. API endpoint: `https://api.anthropic.com/v1/messages`
7. Model name: `claude-3-haiku-20240307` (fastest) or `claude-3-sonnet-20240229`

### Option C: Other Providers (Together, Groq, etc.)

Most providers follow the OpenAI-compatible format. You'll need:
- API Key
- Base URL
- Model name

---

## Environment Configuration

### Step 1: Create Environment File

Create a file named `.env.local` in the project root:

```bash
# Application
NEXT_PUBLIC_APP_URL=https://your-domain.com

# Database
DATABASE_URL=postgresql://postgres:[YOUR_PASSWORD]@[YOUR_HOST]:[PORT]/postgres
SUPABASE_SERVICE_ROLE_KEY=[YOUR_SUPABASE_SERVICE_ROLE_KEY]

# Google OAuth
GOOGLE_CLIENT_ID=[YOUR_GOOGLE_CLIENT_ID]
GOOGLE_CLIENT_SECRET=[YOUR_GOOGLE_CLIENT_SECRET]
GOOGLE_OAUTH_REDIRECT_URI=https://your-domain.com/api/auth/google/callback

# Token Encryption (Generate a random 32-character string)
GMAIL_TOKEN_ENCRYPTION_KEY=[RANDOM_32_CHAR_STRING]

# AI Provider
AI_API_URL=https://api.openai.com/v1/chat/completions
AI_API_KEY=[YOUR_AI_API_KEY]
AI_MODEL_NAME=gpt-4o-mini

# Cron Protection (Generate a random string)
CRON_SECRET=[RANDOM_SECRET_STRING]
```

### Step 2: Generate Encryption Keys

Generate secure random strings for encryption:

```bash
# On macOS/Linux
openssl rand -base64 32

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output and use it for `GMAIL_TOKEN_ENCRYPTION_KEY` and `CRON_SECRET`.

---

## Application Deployment

### Step 1: Install Dependencies

```bash
cd smart-inbox-cleaner
npm install
```

### Step 2: Local Development Test

```bash
npm run dev
```

Visit `http://localhost:3000` and verify:
- Landing page loads
- "Connect Gmail" button redirects to Google
- OAuth flow completes successfully
- Dashboard shows after connection

### Step 3: Build Application

```bash
npm run build
```

Ensure the build completes without errors.

### Step 4: Deploy to Vercel

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy:
```bash
vercel --prod
```

4. During deployment, you'll be asked to configure environment variables. Add all variables from `.env.local`.

### Alternative: Deploy via Vercel Dashboard

1. Push your code to GitHub
2. Go to [Vercel Dashboard](https://vercel.com/dashboard)
3. Click "Add New" → "Project"
4. Import your GitHub repository
5. Configure:
   - Framework Preset: Next.js
   - Build Command: `npm run build`
   - Output Directory: `.next`
6. Add all environment variables from `.env.local`
7. Click "Deploy"

---

## Cron Job Configuration

For automatic syncing and daily summaries, set up cron jobs:

### Option A: Vercel Cron Jobs

Add to your `vercel.json` file:

```json
{
  "crons": [
    {
      "path": "/api/cron/sync",
      "schedule": "*/15 * * * *"
    },
    {
      "path": "/api/cron/daily-summary",
      "schedule": "0 20 * * *"
    }
  ]
}
```

This will:
- Sync emails every 15 minutes
- Generate daily summary at 8 PM UTC

### Option B: External Cron Service (Crontab, UptimeRobot, etc.)

If using a free Vercel plan or want external monitoring:

1. Sign up for [UptimeRobot](https://uptimerobot.com/) or similar
2. Create HTTP monitors:
   - Sync: `POST https://your-domain.com/api/cron/sync`
     - Headers: `Authorization: Bearer [CRON_SECRET]`
     - Interval: Every 15 minutes
   - Daily Summary: `POST https://your-domain.com/api/cron/daily-summary`
     - Headers: `Authorization: Bearer [CRON_SECRET]`
     - Interval: Once daily at preferred time

### Option C: Manual Trigger (Testing)

You can manually trigger these endpoints:

```bash
# Sync emails
curl -X POST \
  -H "Authorization: Bearer [CRON_SECRET]" \
  https://your-domain.com/api/cron/sync

# Generate daily summary
curl -X POST \
  -H "Authorization: Bearer [CRON_SECRET]" \
  https://your-domain.com/api/cron/daily-summary
```

---

## Monitoring & Maintenance

### Database Monitoring

1. Go to Supabase Dashboard
2. Monitor:
   - Database usage
   - Active connections
   - Query performance
3. Set up alerts for:
   - High connection count
   - Database size limits
   - Failed queries

### Application Monitoring

1. Go to Vercel Dashboard
2. Monitor:
   - Function invocations
   - Error rates
   - Build times
3. Set up alerts for:
   - High error rates
   - Function timeouts

### Logs

View application logs:
```bash
vercel logs --json
```

Or in Vercel Dashboard → Your Project → Logs

### Regular Maintenance

**Weekly:**
- Check error logs
- Verify cron jobs are running
- Monitor AI API usage and costs

**Monthly:**
- Review database growth
- Clean up old sync runs if needed
- Check token expiration

**As Needed:**
- Rotate `CRON_SECRET` if compromised
- Update AI model if newer version available
- Backup database (automatic on Supabase)

---

## Troubleshooting

### Issue: "No Gmail account connected"

**Solution:**
1. Check OAuth credentials are correct in Google Cloud
2. Verify redirect URI matches exactly (including https/http)
3. Ensure user is added as a test user in OAuth consent screen
4. Check browser console for specific errors

### Issue: "Failed to obtain access and refresh tokens"

**Solution:**
1. In Google OAuth consent screen, ensure you selected "External"
2. Verify you've added `prompt: 'consent'` in the code (already done)
3. Try revoking access and reconnecting:
   - Go to https://myaccount.google.com/permissions
   - Find "Smart Inbox Cleaner" and remove it
   - Try connecting again

### Issue: Sync not working

**Solution:**
1. Check `CRON_SECRET` is correctly set
2. Verify cron job URL is correct
3. Check Vercel function logs for errors
4. Ensure Gmail account still has active connection

### Issue: AI processing failing

**Solution:**
1. Verify AI_API_URL and AI_API_KEY are correct
2. Check AI provider dashboard for rate limits
3. Ensure model name exists for your provider
4. Check application logs for specific AI errors

### Issue: Database connection errors

**Solution:**
1. Verify DATABASE_URL format is correct
2. Check if IP is allowed (Supabase → Database → IPv4 addon recommended)
3. Ensure SUPABASE_SERVICE_ROLE_KEY is correct
4. Check Supabase status at status.supabase.com

### Issue: Token encryption errors

**Solution:**
1. Ensure `GMAIL_TOKEN_ENCRYPTION_KEY` is exactly 32 characters
2. Regenerate key using openssl or Node.js command
3. **WARNING**: Changing this key will invalidate existing tokens, requiring reconnection

---

## Security Best Practices

1. **Never commit `.env.local`** - It's already in `.gitignore`
2. **Rotate secrets regularly** - Especially `CRON_SECRET`
3. **Use strong passwords** - For Supabase database
4. **Monitor access** - Check Google Cloud OAuth activity
5. **Enable 2FA** - On all accounts (Google, Supabase, Vercel)
6. **Limit API keys** - Use restricted keys when possible
7. **Review permissions** - Periodically check connected apps in Google Account

---

## Cost Estimates

### Free Tier Limits (Estimated Monthly):

**Vercel (Hobby Plan):**
- 100 GB Bandwidth
- 1 TB Edge Requests
- 125k Serverless Function Invocations
- ✅ More than enough for personal use

**Supabase (Free Tier):**
- 500 MB Database
- 2 GB Transfer
- ✅ Sufficient for ~10k emails

**AI Provider (varies):**
- OpenAI: ~$0.005 per email processed
- For 50 emails/day: ~$7.50/month

**Google Cloud:**
- Gmail API: 1 billion quota units/day (free)
- ✅ Free for personal use

---

## Next Steps

After setup is complete:

1. ✅ Test OAuth flow on production domain
2. ✅ Run initial manual sync
3. ✅ Generate first daily summary
4. ✅ Verify cron jobs are running
5. ✅ Bookmark the dashboard
6. ✅ Set calendar reminder to review weekly

---

## Support

For issues or questions:
- Check the [troubleshooting section](#troubleshooting)
- Review application logs in Vercel
- Check GitHub issues (if applicable)
- Consult the README.md in the repository

---

**Happy emailing! 🎉**
