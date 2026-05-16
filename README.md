# AuraHealth Monorepo

Internal web portal powered by a Soroban smart contract on Stellar.

```
apps/
  api/          Fastify + TypeScript REST API
  web/          Next.js 14 frontend (App Router)
contracts/
  portal-config/  Soroban smart contract (Rust)
```

## Stack

| Layer    | Technology                                    |
| -------- | --------------------------------------------- |
| Frontend | Next.js 14, Tailwind CSS, React Query         |
| Backend  | Fastify 4, TypeScript, Zod, JWT               |
| Contract | Soroban SDK 21, Rust, wasm32-unknown-unknown  |
| Wallet   | Freighter (Stellar)                           |
| Tooling  | pnpm workspaces, Turborepo, Vitest, Docker    |

## Quick start

```bash
# 1. Install dependencies
pnpm install

# 2. Copy and fill in env vars
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

# 3. Run everything in dev mode
pnpm dev
```

- Frontend → http://localhost:3000
- API      → http://localhost:3001
- API docs → http://localhost:3001/docs

## Contract

```bash
# Run tests
cd contracts && cargo test --all-features

# Deploy to testnet (requires stellar CLI)
./contracts/scripts/deploy.sh <ADMIN_SECRET_KEY>
```

## Docker

```bash
docker compose up --build
```

## CI

GitHub Actions runs on every push/PR:
- TypeScript lint, typecheck, and unit tests
- Soroban contract tests + WASM build
- Docker image build check
