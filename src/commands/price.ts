import type { Message } from 'discord.js';
import { config } from '../config';
import { searchItems } from '../api/items';
import { fetchLots, fetchExtendedHistory } from '../api/stalcraft';
import {
  buildPriceEmbeds,
  buildMultipleMatchesEmbed,
  buildErrorEmbed,
} from '../utils/embeds';

const PRICE_LOTS_LIMIT = 50;
const PRICE_HISTORY_LIMIT = 200;

export async function handlePrice(message: Message, args: string): Promise<void> {
  if (!args.trim()) {
    await message.reply({ embeds: [buildErrorEmbed(`Usage: \`${config.discord.prefix}price <item name>\``)] });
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
      embeds: [buildMultipleMatchesEmbed(args, results.slice(0, 5), config.discord.prefix, 'price')],
    });
    return;
  }

  const item = results[0];
  const region = config.defaultRegion;

  try {
    const [lotsData, historyData] = await Promise.all([
      fetchLots(region, item.id, PRICE_LOTS_LIMIT),
      fetchExtendedHistory(region, item.id, PRICE_HISTORY_LIMIT).catch(() => null),
    ]);

    const historyPrices = historyData?.prices ?? null;

    const embeds = buildPriceEmbeds(
      item.name,
      region,
      lotsData.lots,
      lotsData.total,
      historyPrices,
    );

    await message.reply({ embeds });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error occurred.';
    await message.reply({ embeds: [buildErrorEmbed(msg)] });
  }
}
