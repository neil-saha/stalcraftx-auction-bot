import type { AuctionLot } from '../api/stalcraft';

export enum RarityTier {
  Golden = 5,
  Red = 4,
  Pink = 3,
  Blue = 2,
  Green = 1,
  White = 0,
}

export interface RarityInfo {
  tier: RarityTier;
  name: string;
  emoji: string;
  color: number;
}

export const RARITY_MAP: Record<RarityTier, RarityInfo> = {
  [RarityTier.Golden]: { tier: RarityTier.Golden, name: 'Golden', emoji: '🟡', color: 0xffd700 },
  [RarityTier.Red]:    { tier: RarityTier.Red,    name: 'Red',    emoji: '🔴', color: 0xff4444 },
  [RarityTier.Pink]:   { tier: RarityTier.Pink,   name: 'Pink',   emoji: '🟣', color: 0xff69b4 },
  [RarityTier.Blue]:   { tier: RarityTier.Blue,   name: 'Blue',   emoji: '🔵', color: 0x5599ff },
  [RarityTier.Green]:  { tier: RarityTier.Green,  name: 'Green',  emoji: '🟢', color: 0x55cc55 },
  [RarityTier.White]:  { tier: RarityTier.White,  name: 'White',  emoji: '⚪', color: 0xcccccc },
};

export const RARITY_ORDER: RarityTier[] = [
  RarityTier.Golden,
  RarityTier.Red,
  RarityTier.Pink,
  RarityTier.Blue,
  RarityTier.Green,
  RarityTier.White,
];

export function extractQuality(additional: Record<string, unknown> | undefined): number {
  if (!additional) return 0;
  const qlt = additional.qlt;
  if (typeof qlt === 'number' && qlt >= 0 && qlt <= 5) return qlt;
  return 0;
}

export function getRarityInfo(qlt: number): RarityInfo {
  const tier = qlt in RARITY_MAP ? (qlt as RarityTier) : RarityTier.White;
  return RARITY_MAP[tier];
}

export interface RarityGroup {
  rarity: RarityInfo;
  lots: AuctionLot[];
}

export function extractLevel(additional: Record<string, unknown> | undefined): number | null {
  if (!additional) return null;
  const ptn = additional.ptn;
  if (typeof ptn === 'number') return ptn;
  if (typeof additional.qlt === 'number') return 0;
  return null;
}

export function groupLotsByRarity(lots: AuctionLot[]): RarityGroup[] {
  const groups = new Map<RarityTier, AuctionLot[]>();

  for (const lot of lots) {
    const qlt = extractQuality(lot.additional);
    const tier = qlt in RARITY_MAP ? (qlt as RarityTier) : RarityTier.White;
    if (!groups.has(tier)) groups.set(tier, []);
    groups.get(tier)!.push(lot);
  }

  for (const groupLots of groups.values()) {
    groupLots.sort((a, b) => a.buyoutPrice - b.buyoutPrice);
  }

  return RARITY_ORDER
    .filter((tier) => groups.has(tier))
    .map((tier) => ({
      rarity: RARITY_MAP[tier],
      lots: groups.get(tier)!,
    }));
}
