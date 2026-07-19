# STELLO

A liquid staking protocol for Stellar (XLM) built on Soroban. Users stake XLM to receive sXLM, participate in validator delegation, and access lending, liquidity pools, governance, and leverage features.

---

## Live links

- Deployed live link (Mainnet) — https://stello-mainnet.vercel.app/
- Live status — https://x.com/stello_fi
- Twitter/X launch post — https://x.com/i/status/2078727429351416067
- Demo video — https://youtu.be/RfuaN6Cvu6g

## Architecture

The project is a monorepo with three main components:

| Component | Description |
|-----------|-------------|
| **contract** | Soroban smart contracts (Rust). sXLM token, staking, lending, LP pool, and governance. |
| **backend** | Node.js API and off-chain services. Handles indexing, validators, rewards, risk, and keeper logic. |
| **frontend** | React SPA. Stake, withdraw, validators, analytics, lending, liquidity, governance, leverage, restaking. |

- **Chain:** Stellar (Soroban). Core staking flow is live on **Stellar Mainnet**.
- **Data:** PostgreSQL (Prisma) for validators, metrics, withdrawals, positions, governance; Redis for event bus.
- **Wallet:** Stellar Freighter (frontend); backend uses admin keypair for contract interactions.

---

## Deployed contract addresses (Mainnet)

| Contract | Address | Explorer |
|----------|---------|----------|
| sXLM Token | `CDWCHBTYGG4BBHZ6XTON4B7PKZG3LPFRJBF7DER2HJ4IQQZQOF675NY2` | [View ↗](https://stellar.expert/explorer/public/contract/CDWCHBTYGG4BBHZ6XTON4B7PKZG3LPFRJBF7DER2HJ4IQQZQOF675NY2) |
| Staking | `CAZX5E745IU525X6ZVFZCVWFXLRDGYAMYC7EALBAUHHW74HTLCBMQDAM` | [View ↗](https://stellar.expert/explorer/public/contract/CAZX5E745IU525X6ZVFZCVWFXLRDGYAMYC7EALBAUHHW74HTLCBMQDAM) |

> LP Pool, Lending, and Governance contracts are built and verified on testnet. Mainnet
> deployment for these is planned for the next cycle as adoption and treasury grow.

### Verified end-to-end on mainnet

The full stake → unstake → claim lifecycle has been tested live on mainnet:

| Action | Transaction |
|---|---|
| Deposit (stake XLM, mint sXLM) | [View ↗](https://stellar.expert/explorer/public/tx/ac32214235228ec0560a56297df5f1afd385b9aba0ed361c593763a777d84a9f) |
| Request withdrawal (burn sXLM) | [View ↗](https://stellar.expert/explorer/public/tx/7ed360616ea060054abb3bfa56b22261f3b340ccddb17337dce61bb484eb6965) |
| Claim withdrawal (receive XLM back) | Confirmed on-chain — see [Staking contract activity ↗](https://stellar.expert/explorer/public/contract/CAZX5E745IU525X6ZVFZCVWFXLRDGYAMYC7EALBAUHHW74HTLCBMQDAM) |

Backend `.env`:

```
STELLAR_NETWORK=mainnet
STELLAR_RPC_URL=https://mainnet.sorobanrpc.com
STELLAR_HORIZON_URL=https://horizon.stellar.org
STELLAR_NETWORK_PASSPHRASE=Public Global Stellar Network ; September 2015

SXLM_TOKEN_CONTRACT_ID=CDWCHBTYGG4BBHZ6XTON4B7PKZG3LPFRJBF7DER2HJ4IQQZQOF675NY2
STAKING_CONTRACT_ID=CAZX5E745IU525X6ZVFZCVWFXLRDGYAMYC7EALBAUHHW74HTLCBMQDAM
LENDING_CONTRACT_ID=
LP_POOL_CONTRACT_ID=
GOVERNANCE_CONTRACT_ID=
```

For the frontend, set the same IDs with the `VITE_` prefix (e.g. `VITE_SXLM_TOKEN_CONTRACT_ID`, `VITE_STAKING_CONTRACT_ID`, etc.). See the full Frontend env table below.

---

## User Onboarding & Feedback

- Google Form: https://docs.google.com/forms/d/e/1FAIpQLSevA3QkqnyWOymDeXeEPHITgTHsmLcHEo_JM6vv81Itg2vAiw/viewform?usp=publish-editor
- Exported responses (Excel/Sheet, 23 users): https://docs.google.com/spreadsheets/d/1a2jN6JwswK5aW802jz-PXnpfvOoYtoDfCgmk5_4ctvk/edit?usp=sharing

We are actively onboarding new mainnet users this cycle. Only users onboarded within the
current review period are counted, per program guidelines — see Adoption History below.

### Adoption History

| Cycle | Users | Network | Notes |
|---|---|---|---|
| April 2026 | 36 | Testnet | Feature-voting / feedback phase (see `FEEDBACK_ANALYSIS.md`) |
| Current cycle (July 2026) | 23 | **Mainnet** | Real staking activity only — verified on-chain, requirement of 20+ met |

Each of the 23 responses corresponds to a wallet address that actually interacted with
the Staking contract on mainnet (deposit and/or withdrawal) — cross-checked against the
[Staking contract's on-chain activity ↗](https://stellar.expert/explorer/public/contract/CAZX5E745IU525X6ZVFZCVWFXLRDGYAMYC7EALBAUHHW74HTLCBMQDAM),
not just form submissions.

## User Guide — How to Use Stello (No Coding Required)

This section is for **end users** trying the live app — not developers. For developer
setup, see "Getting Started" further down.

1. **Get a wallet:** Install the [Freighter browser extension](https://www.freighter.app),
   create a wallet, and switch it to **Mainnet** in Freighter's settings.
2. **Open the app:** Go to https://stello-mainnet.vercel.app
3. **Connect:** Click "Connect Wallet" and approve the connection in Freighter.
4. **Stake:**
   - Go to the "Stake" tab, enter an XLM amount (even a tiny amount like `0.0001` works).
   - Optionally check **"Gasless — we cover your network fee"** so you don't pay any
     network fee at all.
   - Click "Stake XLM" and approve the transaction in Freighter. You'll receive sXLM.
5. **Unstake:**
   - Go to the "Unstake" tab, enter the sXLM amount you want to withdraw (or click MAX).
   - Click "Request Withdrawal" and approve in Freighter. This starts a cooldown.
6. **Claim:**
   - Under "My Withdrawals," your request appears automatically once you refresh —
     no need to remember any ID.
   - Once the cooldown ends, a "Claim" button appears next to it. Click it, approve in
     Freighter, and your XLM is returned to your wallet.
7. **Feedback:** After trying it, please fill out the short feedback form linked in
   "User Onboarding & Feedback" above — it takes about a minute.

## Advanced Feature — Fee Sponsorship (Gasless Transactions)

Implemented via Stellar fee-bump transactions: users sign their own transaction as usual,
but a sponsor account covers the network fee by wrapping it in a fee-bump envelope. Users
never pay a fee — only their intended stake amount leaves their wallet.

- Frontend: "Gasless — we cover your network fee" toggle on the Stake action
- Backend: `stello-frontend-live/api/sponsor-tx.js` (Vercel serverless function) builds,
  signs, and submits the fee-bump transaction using a server-side sponsor key
- Verified live on mainnet: [example gasless transaction ↗](https://stellar.expert/explorer/public/tx/b60e7006689408b28e358113f7bc42578c81c34af62182f8b3290ce92e9c8f37)

## Security

Self-review checklist covering access control, fund safety, arithmetic safety, and testing
performed — see [`SECURITY_REVIEW.md`](./SECURITY_REVIEW.md) in this repository.

## Ecosystem Contribution

- Technical blog: https://medium.com/@jayantvaibhavspj/building-stello-a-liquid-staking-protocol-on-stellar-mainnet-12d5c36d2237
- Tutorial: https://medium.com/@jayantvaibhavspj/tutorial-deploying-a-soroban-liquid-staking-contract-to-stellar-mainnet-fa54c1c21867

### Next Phase (based on feedback)

- Continue onboarding new mainnet users
- Deploy LP Pool, Lending, and Governance contracts to mainnet
- Move cooldown period to its production value once broader onboarding begins
- Security review / audit pass
- Improvement commit (this cycle's README/security/frontend updates): https://github.com/jayantvaibhavspj/stello-liquid-staking/commit/06dc1f3

---

## Prerequisites

- **Node.js** 20+ (backend and frontend)
- **Rust** and **Soroban CLI** (contracts; [Stellar Soroban docs](https://soroban.stellar.org/docs))
- **PostgreSQL** and **Redis** (for backend)
- **pnpm** or **npm** (package manager)

---

## Getting Started

### 1. Smart Contracts (Rust / Soroban)

From the repository root:

```bash
cd contracts
stellar contract build
```

Workspace members:

- `sxlm-token` — sXLM liquid staking token
- `staking` — stake/unstake and delegation
- `lending` — collateralized lending
- `lp-pool` — XLM/sXLM liquidity pool
- `governance` — parameter proposals and voting

Deploy and configure contract IDs per your network (testnet/mainnet) and set the same IDs in backend and frontend environment variables. See `contracts/deploy.sh` for a scripted deployment flow.

### 2. Backend

```bash
cd backend
npm install
# Create .env with required variables (see Environment Variables below)
npx prisma generate
npx prisma migrate dev   # or db push for prototyping
npm run dev
```

Default dev server: `http://localhost:3001`.

Optional: seed database with sample validators and metrics:

```bash
npm run seed
```

### 3. Frontend

```bash
cd frontend
npm install
# Set VITE_* env vars if needed (see Environment Variables)
npm run dev
```

Default dev server: `http://localhost:5173`.

A minimal standalone mainnet frontend (single HTML file, no build step) is also deployed at
https://stello-mainnet.vercel.app/ — see `stello-frontend-live/index.html` in this repo.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string (event bus) |
| `STELLAR_RPC_URL` | Soroban RPC endpoint |
| `STELLAR_NETWORK_PASSPHRASE` | Network passphrase (e.g. Public Global Stellar Network) |
| `STELLAR_HORIZON_URL` | Horizon API URL |
| `SXLM_TOKEN_CONTRACT_ID` | Deployed sXLM token contract ID |
| `STAKING_CONTRACT_ID` | Deployed staking contract ID |
| `LENDING_CONTRACT_ID` | Deployed lending contract ID |
| `LP_POOL_CONTRACT_ID` | Deployed LP pool contract ID |
| `GOVERNANCE_CONTRACT_ID` | Deployed governance contract ID |
| `PORT` | API port (default `3001`) |
| `HOST` | Bind host (default `0.0.0.0`) |
| `ADMIN_SECRET_KEY` | Admin secret key for contract txs |
| `ADMIN_PUBLIC_KEY` | Admin public key |
| `JWT_SECRET` | Secret for JWT auth |
| `JWT_EXPIRES_IN` | JWT expiry (e.g. `24h`) |
| `GOVERNANCE_WEBHOOK_URL` | Optional webhook for governance events |
| `SLACK_WEBHOOK_URL` | Optional Slack webhook |

### Frontend (`frontend/.env`)

Prefix with `VITE_` so Vite exposes them to the client:

| Variable | Description |
|----------|-------------|
| `VITE_NETWORK_NAME` | e.g. `PUBLIC` |
| `VITE_NETWORK_PASSPHRASE` | Stellar network passphrase |
| `VITE_HORIZON_URL` | Horizon URL |
| `VITE_SOROBAN_RPC_URL` | Soroban RPC URL |
| `VITE_SXLM_TOKEN_CONTRACT_ID` | sXLM token contract ID |
| `VITE_STAKING_CONTRACT_ID` | Staking contract ID |
| `VITE_LENDING_CONTRACT_ID` | Lending contract ID |
| `VITE_LP_POOL_CONTRACT_ID` | LP pool contract ID |
| `VITE_GOVERNANCE_CONTRACT_ID` | Governance contract ID |
| `VITE_API_URL` | Backend API base URL (e.g. `http://localhost:3001`) |

---

## Project Structure

```
stello_finance/
├── contracts/                # Soroban contracts (Rust workspace)
│   ├── sxlm-token/
│   ├── staking/
│   ├── lending/
│   ├── lp-pool/
│   ├── governance/
│   └── deploy.sh
├── backend/                  # Node.js API and services
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.ts
│   └── src/
│       ├── api-gateway/      # Fastify server and routes
│       ├── staking-engine/
│       ├── validator-service/
│       ├── reward-engine/
│       ├── risk-engine/
│       ├── event-listener/
│       ├── event-bus/
│       ├── user-service/
│       ├── metrics-cron/
│       ├── keeper/
│       ├── leverage-engine/
│       ├── restaking-engine/
│       └── config/
└── frontend/                 # React + Vite SPA
    └── src/
        ├── components/
        ├── pages/
        ├── hooks/
        ├── lib/
        ├── utils/
        └── config/
```

---

## Backend Scripts

| Script | Command | Description |
|--------|---------|-------------|
| Dev | `npm run dev` | Run with tsx watch |
| Build | `npm run build` | TypeScript compile to `dist/` |
| Start | `npm start` | Run `dist/index.js` |
| DB generate | `npm run db:generate` | Prisma generate client |
| DB migrate | `npm run db:migrate` | Prisma migrate dev |
| DB push | `npm run db:push` | Prisma db push |
| DB studio | `npm run db:studio` | Prisma Studio |
| Seed | `npm run seed` | Run seed script |
| Test | `npm run test` | Vitest |
| Lint | `npm run lint` | TypeScript check |

---

## Frontend Scripts

| Script | Command | Description |
|--------|---------|-------------|
| Dev | `npm run dev` | Vite dev server |
| Build | `npm run build` | TypeScript + Vite build |
| Preview | `npm run preview` | Preview production build |
| Lint | `npm run lint` | ESLint |

---

## Deployment

- **Backend:** `backend/nixpacks.toml` defines build and start (Prisma generate, build, migrate deploy, then `node dist/index.js`). Use with Nixpacks or adapt for your platform.
- **Frontend:** Build with `npm run build` and serve the `dist/` output with any static host; set `VITE_API_URL` to your backend URL. A lightweight static mainnet frontend is also deployed via Vercel CLI from `stello-frontend-live/`.
- **Contracts:** Deploy each contract to your target Stellar network with `contracts/deploy.sh` and record contract IDs in backend and frontend env. sXLM Token and Staking are live on mainnet; LP Pool, Lending, and Governance remain on testnet pending the next deployment cycle.

---

## License

See repository license file.
