import type { AuctionLot, PriceEntry } from '../api/stalcraft';
import { extractLevel, extractQuality } from './rarity';
import { analyzeHistoryForLot } from './history';

export function formatPrice(price: number): string {
  return price.toLocaleString('en-US');
}

export function formatTimeRemaining(endTime: string): string {
  const end = new Date(endTime).getTime();
  const now = Date.now();
  const diff = end - now;

  if (diff <= 0) return 'Expired';

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  }

  return `${hours}h ${minutes}m`;
}

export function formatQuality(qlt: number | undefined): string {
  if (qlt == null || qlt <= 0) return '';
  const filled = Math.min(qlt, 5);
  return '★'.repeat(filled) + '☆'.repeat(Math.max(0, 5 - filled));
}

export function formatTimeAgo(time: string): string {
  const diff = Date.now() - new Date(time).getTime();

  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'just now';
}

export function formatPercent(diff: number): string {
  const sign = diff >= 0 ? '+' : '';
  if (Math.abs(diff) >= 100) {
    return `${sign}${Math.round(diff).toLocaleString('en-US')}%`;
  }
  return `${sign}${diff.toFixed(1)}%`;
}

export function formatCompactPrice(price: number): string {
  if (price >= 1_000_000) {
    const m = price / 1_000_000;
    return m % 1 === 0 ? `${m}M` : `${m.toFixed(1)}M`;
  }
  if (price >= 1_000) {
    const k = price / 1_000;
    return k % 1 === 0 ? `${k}K` : `${k.toFixed(1)}K`;
  }
  return String(price);
}

export interface LotField {
  name: string;
  value: string;
}

export function formatLotField(
  lot: AuctionLot,
  index: number,
  historyPrices: PriceEntry[] | null,
): LotField {
  const level = extractLevel(lot.additional);
  const lvl = level !== null ? ` · +${level}` : '';
  const amount = lot.amount > 1 ? ` x${lot.amount}` : '';

  const name = `#${index} — ${formatPrice(lot.buyoutPrice)} RU${amount}${lvl}`;

  const lines: string[] = [];

  lines.push(`**Start Price**\n${formatPrice(lot.startPrice)} RU`);
  lines.push(`**Time Remaining**\n${formatTimeRemaining(lot.endTime)}`);

  if (historyPrices && historyPrices.length > 0) {
    const qlt = extractQuality(lot.additional);
    const analysis = analyzeHistoryForLot(historyPrices, qlt, level);

    if (analysis.avgPrice !== null) {
      lines.push(`**Average Price**\n${formatPrice(analysis.avgPrice)} RU`);
      lines.push(`**Sales**\n${analysis.salesCount}`);
    }

    if (analysis.periods.length > 0) {
      const parts = analysis.periods.map((p) => {
        const pct = ((lot.buyoutPrice - p.low) / p.low) * 100;
        return `${p.label}: ${formatPrice(p.low)} (${formatPercent(pct)})`;
      });
      lines.push(`**Historical Lows**\n${parts.join('\n')}`);
    }
  }

  return { name, value: lines.join('\n') };
}
