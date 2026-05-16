#!/usr/bin/env bash
# Deploy portal-config contract to Stellar testnet
# Usage: ./scripts/deploy.sh <ADMIN_SECRET_KEY>
set -euo pipefail

NETWORK="${STELLAR_NETWORK:-testnet}"
RPC_URL="${STELLAR_RPC_URL:-https://soroban-testnet.stellar.org}"
NETWORK_PASSPHRASE="Test SDF Network ; September 2015"
ADMIN_SECRET="${1:?Usage: $0 <ADMIN_SECRET_KEY>}"

echo "▶ Building contract (release)…"
cargo build --manifest-path contracts/Cargo.toml \
  --target wasm32-unknown-unknown \
  --release \
  -p portal-config

WASM="contracts/target/wasm32-unknown-unknown/release/portal_config.wasm"

echo "▶ Uploading WASM to $NETWORK…"
WASM_HASH=$(stellar contract upload \
  --network "$NETWORK" \
  --rpc-url "$RPC_URL" \
  --network-passphrase "$NETWORK_PASSPHRASE" \
  --source "$ADMIN_SECRET" \
  --wasm "$WASM")

echo "   WASM hash: $WASM_HASH"

echo "▶ Deploying contract…"
CONTRACT_ID=$(stellar contract deploy \
  --network "$NETWORK" \
  --rpc-url "$RPC_URL" \
  --network-passphrase "$NETWORK_PASSPHRASE" \
  --source "$ADMIN_SECRET" \
  --wasm-hash "$WASM_HASH")

echo "   Contract ID: $CONTRACT_ID"

ADMIN_ADDRESS=$(stellar keys address "$ADMIN_SECRET" 2>/dev/null || \
  stellar account show --secret "$ADMIN_SECRET" | grep Address | awk '{print $2}')

echo "▶ Initialising contract with admin $ADMIN_ADDRESS…"
stellar contract invoke \
  --network "$NETWORK" \
  --rpc-url "$RPC_URL" \
  --network-passphrase "$NETWORK_PASSPHRASE" \
  --source "$ADMIN_SECRET" \
  --id "$CONTRACT_ID" \
  -- initialize \
  --admin "$ADMIN_ADDRESS"

echo ""
echo "✅ Deployment complete!"
echo "   CONTRACT_ID=$CONTRACT_ID"
echo ""
echo "Add to your .env files:"
echo "  PORTAL_CONTRACT_ID=$CONTRACT_ID"
echo "  NEXT_PUBLIC_PORTAL_CONTRACT_ID=$CONTRACT_ID"
