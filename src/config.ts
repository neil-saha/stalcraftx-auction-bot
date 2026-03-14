import 'dotenv/config';

export const config = {
  discord: {
    token: process.env.DISCORD_TOKEN!,
    prefix: process.env.COMMAND_PREFIX || '!',
  },
  exbo: {
    apiBase: process.env.EXBO_API_BASE || 'https://dapi.stalcraft.net',
    demoToken: process.env.EXBO_DEMO_TOKEN || '',
    clientId: process.env.EXBO_CLIENT_ID || '',
    clientSecret: process.env.EXBO_CLIENT_SECRET || '',
  },
  defaultRegion: process.env.DEFAULT_REGION || 'EU',
  maxLotsDisplay: parseInt(process.env.MAX_LOTS_DISPLAY || '5', 10),
  maxHistoryDisplay: parseInt(process.env.MAX_HISTORY_DISPLAY || '5', 10),
};
