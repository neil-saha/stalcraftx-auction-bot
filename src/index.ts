import { Client, GatewayIntentBits, Events } from 'discord.js';
import { config } from './config';
import { loadItems } from './api/items';
import { handlePrice } from './commands/price';
import { handleHistory } from './commands/history';
import { handleHelp } from './commands/help';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once(Events.ClientReady, (c) => {
  console.log(`Bot online as ${c.user.tag}`);
  loadItems();
});

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot) return;
  if (!message.content.startsWith(config.discord.prefix)) return;

  const content = message.content.slice(config.discord.prefix.length).trim();
  const spaceIndex = content.indexOf(' ');
  const command = (spaceIndex === -1 ? content : content.slice(0, spaceIndex)).toLowerCase();
  const args = spaceIndex === -1 ? '' : content.slice(spaceIndex + 1);

  switch (command) {
    case 'price':
      await handlePrice(message, args);
      break;
    case 'history':
      await handleHistory(message, args);
      break;
    case 'help':
      await handleHelp(message);
      break;
  }
});

client.login(config.discord.token).catch((err) => {
  console.error('Failed to login:', err.message);
  process.exit(1);
});
