import { readFileSync } from 'fs';
import { join } from 'path';
import { fuzzySearch, type Item, type SearchResult } from '../utils/fuzzySearch';

let items: Item[] = [];

export function loadItems(): void {
  const filePath = join(__dirname, '../data/items.json');
  try {
    const data = readFileSync(filePath, 'utf-8');
    items = JSON.parse(data);
    console.log(`Loaded ${items.length} items from database.`);
  } catch {
    console.error(`Failed to load items from ${filePath}. Run "npm run fetch-items" first.`);
    items = [];
  }
}

export function searchItems(query: string): SearchResult[] {
  if (items.length === 0) loadItems();
  return fuzzySearch(query, items);
}

export function getItemCount(): number {
  return items.length;
}
