#!/bin/bash

# STALCRAFT Auction API - Test Scripts
# Usage: bash scripts/api-test.sh

CLIENT_ID="2396"
CLIENT_SECRET="zBpebq0YMtMmgPXzqwkCCqkScbOhZflkPxXEDmJE"
BASE="https://eapi.stalcraft.net"
AUTH="-H \"Client-Id: $CLIENT_ID\" -H \"Client-Secret: $CLIENT_SECRET\""

echo "============================================"
echo "  STALCRAFT Auction API - Quick Reference"
echo "============================================"
echo ""
echo "Base URL: $BASE"
echo "Regions:  ru, eu, na, sea"
echo ""
echo "--- COPY & PASTE THESE COMMANDS ---"
echo ""
echo "# Get active lots for an item"
echo "curl -s \"$BASE/{REGION}/auction/{ITEM_ID}/lots?limit=5&sort=buyout_price&order=asc&additional=true\" -H \"Client-Id: $CLIENT_ID\" -H \"Client-Secret: $CLIENT_SECRET\" | python3 -m json.tool"
echo ""
echo "# Get price history for an item"
echo "curl -s \"$BASE/{REGION}/auction/{ITEM_ID}/history?limit=10\" -H \"Client-Id: $CLIENT_ID\" -H \"Client-Secret: $CLIENT_SECRET\" | python3 -m json.tool"
echo ""
echo "# Search for an item ID by name (from GitHub database)"
echo "curl -s \"https://raw.githubusercontent.com/EXBO-Studio/stalcraft-database/main/global/listing.json\" | python3 -c \"import json,sys; [print(f\\\"{i['name']['lines'].get('en','')} | id: {i['data'].split('/')[-1].replace('.json','')}\\\") for i in json.load(sys.stdin) if 'SEARCH_TERM' in i.get('name',{}).get('lines',{}).get('en','').lower()]\""
echo ""
echo "============================================"
echo "  Example: Scallop on SEA"
echo "============================================"
echo ""

echo ">> Fetching Scallop (4l7p) lots on SEA..."
curl -s "$BASE/sea/auction/4l7p/lots?limit=5&sort=buyout_price&order=asc&additional=true" \
  -H "Client-Id: $CLIENT_ID" \
  -H "Client-Secret: $CLIENT_SECRET" | python3 -m json.tool

echo ""
echo ">> Fetching Scallop (4l7p) history on SEA..."
curl -s "$BASE/sea/auction/4l7p/history?limit=5" \
  -H "Client-Id: $CLIENT_ID" \
  -H "Client-Secret: $CLIENT_SECRET" | python3 -m json.tool
