import type { Message } from 'discord.js';
import { config } from '../config';
import { searchItems } from '../api/items';
import { fetchHistory } from '../api/stalcraft';
import {
  buildHistoryEmbed,
  buildMultipleMatchesEmbed,
  buildErrorEmbed,
} from '../utils/embeds';

export async function handleHistory(message: Message, args: string): Promise<void> {
  if (!args.trim()) {
    await message.reply({ embeds: [buildErrorEmbed(`Usage: \`${config.discord.prefix}history <item name>\``)] });
    return;
  }

  const results = searchItems(args);

  if (results.length === 0) {
    await message.reply({
      embeds: [buildErrorEmbed(`No items matching **"${args}"**. Try a different name.`)],
    });
    return;
  }

  if (results.length > 1 && results[0].score > 0) {
    await message.reply({
      embeds: [buildMultipleMatchesEmbed(args, results.slice(0, 5), config.discord.prefix, 'history')],
    });
    return;
  }

  const item = results[0];
  const region = config.defaultRegion;

  try {
    const data = await fetchHistory(region, item.id);
    const embed = buildHistoryEmbed(item.name, region, data.prices, data.total);
    await message.reply({ embeds: [embed] });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error occurred.';
    await message.reply({ embeds: [buildErrorEmbed(msg)] });
  }
}
