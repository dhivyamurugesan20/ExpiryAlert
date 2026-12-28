#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-http://localhost:8080}"
EMAIL="smoke_$(date +%s)@example.com"
PASS="SmokePass123!"

echo "1. Registering $EMAIL..."
TOKEN=$(curl -sf -X POST "$BASE_URL/api/auth/register" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Smoke Test\",\"email\":\"$EMAIL\",\"password\":\"$PASS\"}" \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['token'])")

echo "2. Listing categories..."
curl -sf "$BASE_URL/api/categories" -H "Authorization: Bearer $TOKEN" | grep -q "Identity"

echo "3. Listing documents..."
curl -sf "$BASE_URL/api/documents" -H "Authorization: Bearer $TOKEN" > /dev/null

echo "Smoke test PASSED."