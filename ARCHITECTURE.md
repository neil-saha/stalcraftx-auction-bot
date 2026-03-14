# Auction Price Lister - Discord Bot

## Overview

A Discord bot for STALCRAFT: X that fetches live auction data from the EXBO API.
Users type a command in a Discord channel with an item name, and the bot responds
with current auction listings, prices, time remaining, and price history.

---

## How It Works (User Flow)

```
User types:  !price AK-47
                |
                v
Bot receives MESSAGE_CREATE event via Discord Gateway (WebSocket)
                |
                v
Bot parses the command and extracts item name: "AK-47"
                |
                v
Bot searches the local item database (from EXBO GitHub) for matching items
                |
                v
If match found -> fetch active auction lots from EXBO API
                |
                v
Bot formats the response: prices, buyout, time remaining, quality, etc.
                |
                v
Bot sends embed message(s) back to the Discord channel
```

---

## Tech Stack

| Component       | Technology                  |
|-----------------|-----------------------------|
| Runtime         | Node.js 20+                |
| Discord Library | discord.js v14              |
| HTTP Client     | Built-in fetch (Node 20+)  |
| Language        | TypeScript                  |
| Process Manager | pm2 (production)            |
| Package Manager | npm                         |

---

## Project Structure

```
auction-price-lister/
├── src/
│   ├── index.ts              # Entry point - bot startup, event handlers
│   ├── config.ts             # Environment variables and config
│   ├── commands/
│   │   ├── price.ts          # !price <item> - fetch active auction lots
│   │   ├── history.ts        # !history <item> - fetch price history
│   │   └── help.ts           # !help - list available commands
│   ├── api/
│   │   ├── stalcraft.ts      # EXBO API client (auth, lots, history)
│   │   └── items.ts          # Item name -> item ID resolver
│   ├── utils/
│   │   ├── embeds.ts         # Discord embed message builders
│   │   ├── format.ts         # Price formatting, time remaining calc
│   │   └── fuzzySearch.ts    # Fuzzy item name matching
│   └── data/
│       └── items.json        # Cached item database (name -> id mapping)
├── scripts/
│   └── fetch-items.ts        # Script to download/update item DB from GitHub
├── .env.example              # Template for environment variables
├── .env                      # Actual env vars (gitignored)
├── package.json
├── tsconfig.json
├── .gitignore
├── ARCHITECTURE.md           # This file
└── README.md                 # Setup and usage instructions
```

---

## EXBO API Integration

### Base URLs

| Environment | URL                              |
|-------------|----------------------------------|
| Production  | `https://eapi.stalcraft.net`     |
| Demo/Test   | `https://dapi.stalcraft.net`     |

### Authentication

**Demo API** - uses a pre-made Bearer token from the EXBO docs:
```
Authorization: Bearer {demo_app_access_token}
```
Get the token from `https://eapi.stalcraft.net/overview.html` (App Access Token).

**Production API** - two options:

**Option A - Header-based (simpler):**
```
Client-Id: {your_client_id}
Client-Secret: {your_client_secret}
```

**Option B - OAuth2 Bearer Token:**
```
POST https://exbo.net/oauth/token
Body: grant_type=client_credentials&client_id=...&client_secret=...
```

> The bot should support both auth modes: Bearer token for demo, and Client Credentials for production.
> Which mode to use is determined by which env vars are set.

### Endpoints We Use

#### 1. Get Active Auction Lots

```
GET /{region}/auction/{itemId}/lots
```

Query params: `limit`, `offset`, `sort` (e.g. `buyout_price`), `order` (`asc`/`desc`), `additional` (true/false)

Response:
```json
{
  "total": 4,
  "lots": [
    {
      "itemId": "g43rp",
      "amount": 1,
      "startPrice": 17000000,
      "buyoutPrice": 17500000,
      "startTime": "2024-01-07T15:47:54Z",
      "endTime": "2024-01-07T21:47:54Z",
      "additional": { "qlt": 3, "ptn": 5 }
    }
  ]
}
```

#### 2. Get Price History

```
GET /{region}/auction/{itemId}/history
```

Query params: `limit`, `offset`

Response:
```json
{
  "total": 2155,
  "prices": [
    { "amount": 1, "price": 261000, "time": "2023-01-18T23:49:08Z" }
  ]
}
```

### Regions

| Code | Description                      |
|------|----------------------------------|
| `RU` | Russian servers                  |
| `EU` | Europe (Steam/Global)            |
| `NA` | North America (Steam/Global)     |
| `SEA`| Southeast Asia (Steam/Global)    |

### Item ID Resolution

Item names are NOT in the API itself. They live in a separate GitHub repo:
`https://github.com/EXBO-Studio/stalcraft-database`

Each item has a JSON file with multilingual names, category, rarity, etc.
We pre-download this data into `src/data/items.json` as a name-to-ID lookup map.

---

## Discord Bot Architecture

### Connection Model

**Gateway Bot (WebSocket)** - maintains a persistent connection to Discord.

Required intents:
- `Guilds` - access to guild (server) info
- `GuildMessages` - receive message events in channels
- `MessageContent` - read actual message text (privileged intent, must be enabled in Developer Portal)

### Command Prefix

Default prefix: `!` (configurable via .env)

### Commands

| Command                    | Description                                     |
|----------------------------|-------------------------------------------------|
| `!price <item name>`      | Show active auction lots with prices             |
| `!history <item name>`    | Show recent sale history (last 10 sales)         |
| `!help`                   | Show available commands                          |

### Fuzzy Search

Users won't type exact item names. We use basic fuzzy matching:
1. Normalize input (lowercase, trim)
2. Check for exact substring match first
3. Fall back to Levenshtein distance / includes-based matching
4. If multiple matches, show top 5 and ask user to be more specific

### Response Format (Discord Embeds)

```
┌─────────────────────────────────────────┐
│ 🔫 AK-47 (Rank 3)                      │
│ Region: EU                              │
├─────────────────────────────────────────┤
│ Active Lots: 4                          │
│                                         │
│ Lot 1:                                  │
│   Start Price: 17,000,000               │
│   Buyout Price: 17,500,000              │
│   Time Left: 3h 42m                     │
│   Quality: ★★★                          │
│                                         │
│ Lot 2:                                  │
│   Start Price: 16,500,000               │
│   Buyout Price: 18,000,000              │
│   Time Left: 1h 15m                     │
│   Quality: ★★★★                         │
│                                         │
│ ... (showing first 5 of 4 lots)         │
├─────────────────────────────────────────┤
│ Recent Sales (last 5):                  │
│ 16,800,000 (2 days ago)                 │
│ 17,200,000 (3 days ago)                 │
│ 15,900,000 (5 days ago)                 │
└─────────────────────────────────────────┘
```

---

## Configuration (.env)

```env
# Discord
DISCORD_TOKEN=your_discord_bot_token
COMMAND_PREFIX=!
DEFAULT_REGION=EU

# EXBO API
EXBO_API_BASE=https://eapi.stalcraft.net

# Demo API auth (use this for development)
EXBO_DEMO_TOKEN=your_demo_app_access_token

# Production API auth (use these for production, leave blank if using demo)
EXBO_CLIENT_ID=your_exbo_client_id
EXBO_CLIENT_SECRET=your_exbo_client_secret

# Optional
MAX_LOTS_DISPLAY=5
MAX_HISTORY_DISPLAY=5
```

---

## Hosting & Deployment

### Why NOT Vercel/Serverless

Discord gateway bots require a persistent WebSocket connection. Serverless platforms
(Vercel, AWS Lambda, Cloudflare Workers) cannot maintain long-lived connections.
There is no workaround - Discord doesn't support outgoing webhooks for message events.

### Local Development

1. Clone the repo
2. Copy `.env.example` to `.env` and fill in credentials
3. `npm install`
4. `npm run dev` (runs with ts-node + nodemon for hot reload)

### Production: Oracle Cloud Free Tier (Recommended)

**Why Oracle Cloud:**
- Truly free forever (Always Free tier, not a trial)
- ARM VM: up to 4 OCPUs, 24 GB RAM (massive overkill for a bot)
- No credit card charges (card needed for verification only)
- Runs 24/7 with no sleep/shutdown

**Deployment steps:**
1. Provision an Always Free ARM instance (Ubuntu 22.04)
2. SSH in, install Node.js 20+
3. Clone the repo, `npm install && npm run build`
4. Run with pm2: `pm2 start dist/index.js --name auction-bot`
5. pm2 auto-starts on reboot: `pm2 startup && pm2 save`

### Alternative: Any VPS ($3-5/month)

- Hetzner Cloud: ~$3.29/month
- DigitalOcean: $4/month
- Linode: $5/month

Same deployment steps as Oracle, just a different provider.

---

## Error Handling Strategy

| Scenario                  | Handling                                        |
|---------------------------|-------------------------------------------------|
| Item not found            | "No items matching X. Try a different name."    |
| No active lots            | "No active auctions for X right now."           |
| EXBO API down/error       | "API is currently unavailable. Try again later." |
| Rate limited              | Queue requests, retry with backoff               |
| Discord API error         | Log error, notify in channel if possible         |
| Invalid command            | Show help text                                  |

---

## Security

- Bot token and API secrets stored in .env (never committed)
- .gitignore excludes .env, node_modules, dist
- Bot only responds to messages with the command prefix
- No user data is stored or logged
- API credentials use least-privilege (client credentials, no user data access)

---

## Future Enhancements (Not in v1)

- Slash commands (`/price`, `/history`) in addition to prefix commands
- Price alerts: "notify me when X drops below Y"
- Multi-region support per user preference
- Item category browsing
- Price trend charts (using canvas/chart generation)
