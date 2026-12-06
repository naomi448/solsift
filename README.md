# SolSift

**Sift a Solana token before you trust it.** Paste or scan a mint address and SolSift returns a
**CLEAR / CAUTION / AVOID** verdict with a score and open, sourced reasons — price, top-pool liquidity,
pool age, holder concentration, sell pressure, and the mint/freeze authority cross-checked against the
chain itself.

Built for **Long Tail: a CoinGecko API Hackathon on Solana** (Superteam Earn), **Seeker Mobile Apps**
track. SolSift is a new project built from 1 December 2026, scaffolded from the official Solana Mobile
template (`npx solana-mobile@latest create`, `expo-kit-wallet` template: Expo / React Native /
Solana Kit / Mobile Wallet Adapter). It is a native Android app — not a WebView or wrapped web app.

## Install the APK

**[Download solsift.apk](https://github.com/naomi448/solsift/releases/download/v1.0.0/solsift.apk)**
(GitHub release v1.0.0, 165.7 MB, package `com.solsift.app`) — open the file on an Android phone and
allow installs from your browser or files app when asked.

**Demo video (1:47):** https://drive.google.com/file/d/1bm2IxXL6bz6vnacrq5KMSIjRPdmnHSpb/view —
a full run on a real phone: Wrapped SOL → CLEAR 86, a just-launched token → AVOID 42, then the
Fake Wallet connect + sign-message unlocking the watchlist, and the on-device history.

The app talks to the live proxy at
`solsift-proxy.vercel.app`, so token checks work immediately. For the Watchlist wallet flow, any
Mobile Wallet Adapter wallet works — including the Solana Mobile **Fake Wallet**, which is what the
demo video uses.

## What it does

- **Check** — paste a Solana mint address or scan its QR code. The verdict card shows every scoring
  factor with its evidence and its source, so the result can be audited line by line.
- **Watchlist** — an on-device watchlist (MMKV), bound to your wallet address (see "How Solana Mobile
  is used" for exactly what the wallet does — and does not do — in SolSift).
- **History** — your recent checks, stored only on the device.

## How CoinGecko API is used

CoinGecko is SolSift's entire evidence base. The app itself never calls CoinGecko and never holds an
API key: it calls a small server-side proxy in this repo (`proxy/`), which is the only place the
CoinGecko Pro key exists (a server environment variable — a key bundled in an APK can be extracted,
and the hackathon treats leaked keys as disqualifying).

For each mint, the proxy calls the CoinGecko Pro API (onchain, network `solana`):

- `GET /onchain/networks/solana/tokens/{mint}` — price, FDV, market cap, 24h volume
- `GET /onchain/networks/solana/tokens/{mint}/info` — security flags: mint/freeze authority,
  honeypot, developer holding, `gt_score`
- `GET /onchain/networks/solana/tokens/{mint}/pools` — pool liquidity and pool creation times
- `GET /onchain/networks/solana/tokens/{mint}/top_holders` — holder concentration (LP-labelled
  holders excluded)
- `GET /onchain/networks/solana/pools/{pool}/trades` — recent sell pressure in the top pool
- `GET /onchain/networks/solana/new_pools` — the "just launched" example token

Scoring is a fixed, published rubric (`proxy/lib/score.js`, unit-tested): start at 100; deduct for an
active mint authority (−45, and the score is hard-capped at 40 — the issuer can print supply), an
active freeze authority (−25), a honeypot flag, thin liquidity, young pools, holder concentration,
developer holding, sell pressure and a low GeckoTerminal score. Bands: ≥75 CLEAR, 45–74 CAUTION,
<45 AVOID. No LLM, no invented numbers.

Data by CoinGecko API, attributed in the app wherever it is shown.

## How Solana is used

SolSift investigates Solana SPL tokens on mainnet. Beyond CoinGecko's Solana onchain data, the proxy
independently reads each mint account directly via Solana JSON-RPC (`getAccountInfo`, jsonParsed) —
mint authority, freeze authority, supply, decimals — and compares it with CoinGecko's flags.
Disagreements are surfaced as findings, and the RPC read is treated as ground truth.

## How Solana Mobile is used

SolSift's checks are fully read-only — **no transaction is ever constructed or signed, and no trading
links exist anywhere in the app.** The app uses Mobile Wallet Adapter for exactly one thing:
connecting a wallet and signing a **plain-text verification message** that unlocks the
address-bound watchlist. Signing a message cannot move funds. The template's transaction-signing
demo code was removed from this codebase; the only signature SolSift ever requests is that one
message. The demo video uses the Solana Mobile **Fake Wallet**, as the track instructions suggest.

## Run it

### 1. The proxy

```bash
cd proxy
cp .env.example .env   # put your CoinGecko Pro key in .env — server only, never commit it
npm test               # rubric unit tests
npm start              # listens on :8787 (or $PORT)
```

Deploy `proxy/` as its own Vercel project (or any Node host) and set `COINGECKO_API_KEY` in the
host's environment variables.

### 2. The app

```bash
npm install
# point the app at your proxy (public config, not a secret):
#   EXPO_PUBLIC_PROXY_URL=https://your-proxy.example  — or edit expo.extra.proxyUrl in app.json
npx eas build --platform android --profile preview   # installable APK via EAS Build
```

Local development uses an Expo development client (native modules, no Expo Go):
`npm run android` with a device/emulator, after starting the proxy.

## Screenshots

From the release APK, running on a real phone:

| Check | Verdict | Watchlist unlocked |
|---|---|---|
|---|---|---|
| ![Check screen](docs/screenshots/01-check.jpg) | ![Wrapped SOL verdict: CLEAR 86/100 with per-factor evidence](docs/screenshots/02-verdict-wsol.jpg) | ![Watchlist unlocked by a wallet signature](docs/screenshots/03-watchlist-unlocked.jpg) |

![History: the Wrapped SOL check, recorded on-device](docs/screenshots/04-history.jpg)

## Verified behaviour (proxy, live CoinGecko data, 6 Dec 2026)

- Wrapped SOL → **CLEAR** (81 on first run; the score moves a little with live sell pressure)
- BONK → **CLEAR 83**
- A token whose pool was minutes old → **AVOID 42** ($0 top-pool reserve, 0.0h history, holders not
  yet indexed, gt_score 22)

Not financial advice. SolSift shows evidence; the decision is yours.
