import { config } from '../config';

export interface AuctionLot {
  itemId: string;
  amount: number;
  startPrice: number;
  buyoutPrice: number;
  startTime: string;
  endTime: string;
  additional: Record<string, unknown>;
}

export interface LotsResponse {
  total: number;
  lots: AuctionLot[];
}

export interface PriceEntry {
  amount: number;
  price: number;
  time: string;
  additional?: Record<string, unknown>;
}

export interface HistoryResponse {
  total: number;
  prices: PriceEntry[];
}

function getAuthHeaders(): Record<string, string> {
  if (config.exbo.demoToken) {
    return { Authorization: `Bearer ${config.exbo.demoToken}` };
  }
  if (config.exbo.clientId && config.exbo.clientSecret) {
    return {
      'Client-Id': config.exbo.clientId,
      'Client-Secret': config.exbo.clientSecret,
    };
  }
  throw new Error('No EXBO API credentials configured. Set EXBO_DEMO_TOKEN or EXBO_CLIENT_ID + EXBO_CLIENT_SECRET.');
}

async function apiFetch<T>(path: string): Promise<T> {
  const url = `${config.exbo.apiBase}${path}`;
  const res = await fetch(url, { headers: getAuthHeaders() });

  if (res.status === 401) throw new Error('API authentication failed. Check your credentials.');
  if (res.status === 404) throw new Error('Item or region not found.');
  if (res.status === 429) throw new Error('Rate limited by the API. Try again in a moment.');
  if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);

  return res.json() as Promise<T>;
}

export async function fetchLots(
  region: string,
  itemId: string,
  limit?: number,
): Promise<LotsResponse> {
  const params = new URLSearchParams({
    limit: String(limit ?? config.maxLotsDisplay),
    sort: 'buyout_price',
    order: 'asc',
    additional: 'true',
  });
  return apiFetch<LotsResponse>(`/${region}/auction/${itemId}/lots?${params}`);
}

export async function fetchHistory(region: string, itemId: string): Promise<HistoryResponse> {
  const params = new URLSearchParams({
    limit: String(config.maxHistoryDisplay),
    additional: 'true',
  });
  return apiFetch<HistoryResponse>(`/${region}/auction/${itemId}/history?${params}`);
}

export async function fetchExtendedHistory(
  region: string,
  itemId: string,
  limit: number = 200,
): Promise<HistoryResponse> {
  const params = new URLSearchParams({
    limit: String(limit),
    additional: 'true',
  });
  return apiFetch<HistoryResponse>(`/${region}/auction/${itemId}/history?${params}`);
}
