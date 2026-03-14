# Setup Guide - What You Need To Do

## Step 1: Create a Discord Bot (5 minutes)

1. Go to **https://discord.com/developers/applications**
2. Click **"New Application"** (top right)
3. Name it something like `Auction Price Lister` -> click **Create**
4. Go to the **"Bot"** tab (left sidebar)
5. Click **"Reset Token"** -> copy the token and save it somewhere safe. You'll need this as `DISCORD_TOKEN`
6. **IMPORTANT - Enable Privileged Intents** (scroll down on the Bot page):
   - Toggle ON: **Message Content Intent**
   - Toggle ON: **Server Members Intent** (optional but useful)
   - Toggle ON: **Presence Intent** (optional)
   - Click **Save Changes**

### Invite the Bot to Your Server

7. Go to the **"OAuth2"** tab (left sidebar)
8. Under **"OAuth2 URL Generator"**, check these scopes:
   - `bot`
   - `applications.commands` (for future slash commands)
9. Under **"Bot Permissions"** that appears below, check:
   - `Send Messages`
   - `Send Messages in Threads`
   - `Embed Links`
   - `Read Message History`
   - `View Channels`
10. Copy the generated URL at the bottom
11. Open that URL in your browser -> select your test server -> click **Authorize**

The bot should now appear (offline) in your server's member list.

---

## Step 2: Get EXBO API Credentials (may take time)

### Option A: Use Demo API (Instant, for development)

The Demo API at `https://dapi.stalcraft.net` requires a **Bearer token** (not client ID/secret).
EXBO provides pre-made demo tokens in their docs at `https://eapi.stalcraft.net/overview.html`.

1. Copy the **App Access Token** from the overview page
2. Set the following in your `.env`:
   ```
   EXBO_API_BASE=https://dapi.stalcraft.net
   EXBO_DEMO_TOKEN=<paste the App Access Token here>
   ```
3. Requests must use `Authorization: Bearer <token>` header (not `Client-Id`/`Client-Secret`)

The demo API works for **all regions** (RU, EU, NA, SEA) but returns synthetic/mock data
(e.g. identical prices across lots). Good enough for development and testing the bot structure.

> Note: Demo tokens have a long expiry but are shared/public. Do not use them in production.

### Option B: Register for Production API (requires approval)

1. You need an **EXBO account**. If you play via Steam, link your Steam account at **https://exbo.net**
2. Open Telegram and go to **https://t.me/stalcraft_api_bot**
3. Authenticate with your EXBO account
4. Send `/newapp` to the bot
5. Fill in the details:
   - **App Name:** Auction Price Lister
   - **Description:** Discord bot that fetches auction prices for STALCRAFT items
   - **Redirect URI:** `http://localhost` (we don't use OAuth redirect, but it's required)
6. Wait for approval (can take days to weeks)
7. Once approved, you'll get `client_id` and `client_secret`

> **Recommendation:** Start with Demo API. Apply for production API in parallel.
> Switch to production later by just changing the env vars.

---

## Step 3: Prepare Your Local Environment

### Install Prerequisites

- **Node.js 20+**: Download from https://nodejs.org (LTS version)
- **Git**: You likely already have this

### Verify

```bash
node --version   # Should be v20+
npm --version    # Should be v9+
```

---

## Summary of Credentials You Need

| Variable            | Where to Get It                          | Required for Dev? |
|---------------------|------------------------------------------|-------------------|
| `DISCORD_TOKEN`     | Discord Developer Portal -> Bot -> Token | YES               |
| `EXBO_DEMO_TOKEN`   | EXBO docs overview page (App Access Token) | YES (for demo API) |
| `EXBO_CLIENT_ID`    | Telegram bot after approval              | NO (production only) |
| `EXBO_CLIENT_SECRET`| Telegram bot after approval              | NO (production only) |

---

## Step 4: Hosting (Later, After Local Dev Works)

### Oracle Cloud Free Tier (Recommended for Production)

1. Go to **https://cloud.oracle.com/free**
2. Sign up (requires credit card for verification - no charges)
3. Create an **Always Free** Compute Instance:
   - Shape: `VM.Standard.A1.Flex` (ARM)
   - OCPUs: 1 (up to 4 free)
   - Memory: 6 GB (up to 24 GB free)
   - Image: Ubuntu 22.04 or 24.04
4. Download the SSH key during creation
5. Once instance is running, SSH in:
   ```bash
   ssh -i your-key.pem ubuntu@<instance-ip>
   ```
6. Install Node.js:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```
7. Install pm2:
   ```bash
   sudo npm install -g pm2
   ```
8. Clone your repo, set up .env, build, and run:
   ```bash
   git clone <your-repo-url>
   cd auction-price-lister
   npm install
   npm run build
   pm2 start dist/index.js --name auction-bot
   pm2 startup   # auto-start on reboot
   pm2 save
   ```

---

## What Happens Next

Once you've done Steps 1-3 above, tell me and I'll write the actual code.
The development workflow will be:

1. `npm run dev` -> starts bot locally with hot reload
2. Test in your Discord server
3. Iterate until it works
4. Build and deploy to Oracle Cloud (or any VPS)
