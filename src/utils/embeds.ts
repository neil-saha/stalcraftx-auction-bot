import { EmbedBuilder } from 'discord.js';
import type { AuctionLot, PriceEntry } from '../api/stalcraft';
import { formatPrice, formatTimeAgo, formatLotField } from './format';
import { groupLotsByRarity, RARITY_MAP, RarityTier } from './rarity';
import type { SearchResult } from './fuzzySearch';

const COLORS = {
  history: 0x3498db,
  help: 0x2ecc71,
  error: 0xe74c3c,
  matches: 0xf1c40f,
} as const;

const MAX_FIELDS_PER_EMBED = 20;

function pluralLots(n: number): string {
  return n === 1 ? '1 lot' : `${n} lots`;
}

export function buildPriceEmbeds(
  itemName: string,
  region: string,
  lots: AuctionLot[],
  total: number,
  historyPrices: PriceEntry[] | null,
): EmbedBuilder[] {
  const embeds: EmbedBuilder[] = [];
  const groups = groupLotsByRarity(lots);

  const highestColor = groups.length > 0
    ? groups[0].rarity.color
    : RARITY_MAP[RarityTier.White].color;

  // --- Summary ---
  const summary = new EmbedBuilder()
    .setColor(highestColor)
    .setTitle(itemName)
    .setTimestamp();

  let desc = `**${region}** · ${pluralLots(total)} active`;

  if (lots.length === 0) {
    desc += '\n\nNo active auctions right now.';
  }

  summary.setDescription(desc);

  if (total > lots.length) {
    summary.setFooter({ text: `Showing ${lots.length} of ${total}` });
  }

  embeds.push(summary);

  // --- Rarity Groups ---
  let lotIndex = 1;
  for (const group of groups) {
    const fields = group.lots.map((lot) =>
      formatLotField(lot, lotIndex++, historyPrices),
    );

    const totalChunks = Math.ceil(fields.length / MAX_FIELDS_PER_EMBED);

    for (let i = 0; i < fields.length; i += MAX_FIELDS_PER_EMBED) {
      const chunk = fields.slice(i, i + MAX_FIELDS_PER_EMBED);
      const chunkIdx = Math.floor(i / MAX_FIELDS_PER_EMBED);
      const count = pluralLots(group.lots.length);
      const title =
        totalChunks > 1
          ? `${group.rarity.emoji} ${group.rarity.name} — ${count} [${chunkIdx + 1}/${totalChunks}]`
          : `${group.rarity.emoji} ${group.rarity.name} — ${count}`;

      const embed = new EmbedBuilder()
        .setColor(group.rarity.color)
        .setTitle(title);

      for (const field of chunk) {
        embed.addFields({ name: field.name, value: field.value, inline: false });
      }

      embeds.push(embed);
    }
  }

  return embeds.slice(0, 10);
}

export function buildHistoryEmbed(
  itemName: string,
  region: string,
  prices: PriceEntry[],
  total: number,
): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setColor(COLORS.history)
    .setTitle(`${itemName} — Price History`)
    .setDescription(`**${region}** · ${total.toLocaleString('en-US')} total sales`)
    .setTimestamp();

  if (prices.length === 0) {
    embed.addFields({ name: 'No History', value: 'No sales recorded for this item.' });
    return embed;
  }

  const lines = prices.map(
    (p) => `**${formatPrice(p.price)}** (x${p.amount}) — ${formatTimeAgo(p.time)}`,
  );

  embed.addFields({
    name: `Recent Sales (last ${prices.length})`,
    value: lines.join('\n'),
  });

  return embed;
}

export function buildHelpEmbed(prefix: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(COLORS.help)
    .setTitle('Auction Price Lister')
    .addFields(
      {
        name: `${prefix}price <item>`,
        value: 'Active auction lots with prices, rarity, and historical comparison.',
      },
      {
        name: `${prefix}history <item>`,
        value: 'Recent sale history.',
      },
      {
        name: `${prefix}help`,
        value: 'Show this message.',
      },
    )
    .setFooter({ text: 'Fuzzy matching supported — just type part of the name.' });
}

export function buildMultipleMatchesEmbed(
  query: string,
  matches: SearchResult[],
  prefix: string,
  command: string,
): EmbedBuilder {
  const list = matches
    .map((m, i) => `${i + 1}. **${m.name}** (${m.category})`)
    .join('\n');

  return new EmbedBuilder()
    .setColor(COLORS.matches)
    .setTitle('Multiple Items Found')
    .setDescription(
      `**"${query}"** matched multiple items:\n\n${list}\n\nBe more specific, e.g. \`${prefix}${command} ${matches[0].name}\``,
    );
}

export function buildErrorEmbed(message: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(COLORS.error)
    .setDescription(message);
}
