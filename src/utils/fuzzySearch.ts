export interface Item {
  id: string;
  name: string;
  category: string;
}

export interface SearchResult extends Item {
  score: number;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }

  return dp[m][n];
}

export function fuzzySearch(query: string, items: Item[]): SearchResult[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  // 1. Exact match
  const exact = items.filter(i => i.name.toLowerCase() === q);
  if (exact.length > 0) {
    return exact.map(i => ({ ...i, score: 0 }));
  }

  // 2. Starts-with match
  const startsWith = items.filter(i => i.name.toLowerCase().startsWith(q));
  if (startsWith.length > 0) {
    return startsWith
      .map(i => ({ ...i, score: 1 }))
      .slice(0, 10);
  }

  // 3. Substring match
  const substring = items.filter(i => i.name.toLowerCase().includes(q));
  if (substring.length > 0) {
    return substring
      .map(i => ({ ...i, score: 2 }))
      .slice(0, 10);
  }

  // 4. Levenshtein distance (only for short queries to avoid noise)
  const maxDist = Math.max(2, Math.floor(q.length * 0.4));
  const scored = items
    .map(i => ({ ...i, score: levenshtein(q, i.name.toLowerCase()) }))
    .filter(r => r.score <= maxDist)
    .sort((a, b) => a.score - b.score)
    .slice(0, 5);

  return scored;
}
