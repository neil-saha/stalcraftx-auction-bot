import type { PriceEntry } from '../api/stalcraft';
import { extractQuality, extractLevel } from './rarity';

export interface HistoricalPeriod {
  label: string;
  days: number;
  low: number;
}

export interface HistoricalAnalysis {
  periods: HistoricalPeriod[];
  avgPrice: number | null;
  salesCount: number;
}

const PERIODS = [
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
  { label: '180d', days: 180 },
];

/** Compute historical lows filtered by matching quality and level. */
export function analyzeHistoryForLot(
  prices: PriceEntry[],
  qlt: number,
  level: number | null,
): HistoricalAnalysis {
  // Filter history to same quality tier
  const filtered = prices.filter((p) => {
    const pQlt = extractQuality(p.additional);
    if (pQlt !== qlt) return false;
    // Match level: if lot has a level, only compare against same level
    if (level !== null && level > 0) {
      const pLevel = extractLevel(p.additional);
      if (pLevel !== level) return false;
    } else {
      // Lot is +0 or no level — only compare against other +0 / no-level sales
      const pLevel = extractLevel(p.additional);
      if (pLevel !== null && pLevel > 0) return false;
    }
    return true;
  });

  return computeLows(filtered);
}

/** Compute overall historical lows (no filtering). */
export function analyzeHistoryOverall(prices: PriceEntry[]): HistoricalAnalysis {
  return computeLows(prices);
}

function computeLows(prices: PriceEntry[]): HistoricalAnalysis {
  const now = Date.now();
  const periods: HistoricalPeriod[] = [];

  for (const period of PERIODS) {
    const cutoff = now - period.days * 24 * 60 * 60 * 1000;
    const relevant = prices.filter((p) => new Date(p.time).getTime() >= cutoff);
    if (relevant.length === 0) continue;

    const low = Math.min(...relevant.map((p) => p.price));
    periods.push({ label: period.label, days: period.days, low });
  }

  const salesCount = prices.length;
  const avgPrice =
    salesCount > 0
      ? Math.round(prices.reduce((sum, p) => sum + p.price, 0) / salesCount)
      : null;

  return { periods, avgPrice, salesCount };
}
