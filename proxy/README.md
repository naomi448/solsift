# solsift-proxy

Server-side proxy for **SolSift**, a native Android token-safety checker for
Solana built for the Long Tail hackathon (CoinGecko API × Superteam Earn),
Seeker Mobile Apps track.

The mobile app never calls CoinGecko directly. It calls this proxy, which
holds the CoinGecko Pro API key in a server environment variable only —
a key bundled in an APK can be extracted, and the hackathon rules treat a
leaked key as disqualifying. This proxy is a separate, new deployment written
for SolSift (it is not the TailGuard deployment).

## Endpoints (read-only)

- `GET /api/health` → `{ ok, live, service }`
- `GET /api/check?mint=<base58 mint>` → token verdict:
  `{ verdict: CLEAR | CAUTION | AVOID, score, factors[], token, topPool, crossCheck, attribution }`
- `GET /api/examples` → Wrapped SOL, BONK, and the newest pool's token

## How a check works

1. CoinGecko Pro API (server-side): token + info/security flags
   (`/onchain/networks/solana/tokens/{mint}` and `.../info`), pools and
   liquidity (`.../pools`), top holders (`.../top_holders`), recent trades
   of the top pool (`/onchain/networks/solana/pools/{pool}/trades`).
2. Solana JSON-RPC cross-check: the mint account is read directly
   (`getAccountInfo`, jsonParsed) for mint/freeze authority, supply and
   decimals. Disagreements with CoinGecko are surfaced as findings; the RPC
   read is treated as ground truth.
3. A fixed, published rubric (`lib/score.js`, unit-tested) scores the
   evidence: start at 100, deduct for active mint authority (−45, hard cap
   40), active freeze authority (−25), honeypot flag, thin liquidity, young
   pools, holder concentration, developer holding, sell pressure and a low
   GeckoTerminal score. Bands: ≥75 CLEAR, 45–74 CAUTION, <45 AVOID.

Read-only by design: no wallet connection, no signatures, no transactions
happen in this proxy.

## Run locally

```bash
cp .env.example .env   # then put your CoinGecko Pro key in .env (server only)
npm test               # rubric unit tests
npm start              # listens on $PORT (default 8787)
curl localhost:8787/api/health
curl "localhost:8787/api/check?mint=So11111111111111111111111111111111111111112"
```

## Deploy (Vercel)

Import this folder as its own Vercel project and set `COINGECKO_API_KEY`
(and optionally `COINGECKO_BASE_URL`, `SOLANA_RPC_URL`) as environment
variables in the Vercel dashboard. `api/[...slug].js` routes all `/api/*`
traffic to the same server code. Never commit `.env`.

## Verified live (6 Dec 2026, local run against the real CoinGecko Pro API)

- Wrapped SOL → **CLEAR 81**
- BONK → **CLEAR 83**
- "Trev", a token whose pool was minutes old → **AVOID 42**
  ($0 top-pool reserve, 0.0h history, holders not yet indexed, gt_score 22)

Data by CoinGecko API.
