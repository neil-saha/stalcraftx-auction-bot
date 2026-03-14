import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const LISTING_URL =
  'https://raw.githubusercontent.com/EXBO-Studio/stalcraft-database/main/global/listing.json';

interface ListingItem {
  data: string;
  name: {
    lines: Record<string, string>;
  };
}

interface OutputItem {
  id: string;
  name: string;
  category: string;
}

async function main() {
  console.log('Fetching item database from GitHub...');

  const res = await fetch(LISTING_URL);
  if (!res.ok) {
    console.error(`Failed to fetch: ${res.status} ${res.statusText}`);
    process.exit(1);
  }

  const listing: ListingItem[] = await res.json();
  console.log(`Fetched ${listing.length} items from listing.`);

  const items: OutputItem[] = [];

  for (const entry of listing) {
    const englishName = entry.name?.lines?.en;
    if (!englishName) continue;

    // Extract ID from data path: /items/artefact/electrophysical/gyq5.json -> gyq5
    const filename = entry.data.split('/').pop();
    if (!filename) continue;
    const id = filename.replace('.json', '');

    // Extract category from data path: /items/artefact/electrophysical/gyq5.json -> artefact
    const parts = entry.data.split('/').filter(Boolean);
    const category = parts.length >= 2 ? parts[1] : 'unknown';

    items.push({ id, name: englishName, category });
  }

  const outDir = join(__dirname, '../src/data');
  mkdirSync(outDir, { recursive: true });

  const outPath = join(outDir, 'items.json');
  writeFileSync(outPath, JSON.stringify(items, null, 2));

  console.log(`Wrote ${items.length} items to ${outPath}`);
}

main();
