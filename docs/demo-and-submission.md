# SolSift — demo video script & submission pack

Long Tail: a CoinGecko API Hackathon on Solana (Superteam Earn) — **Seeker Mobile Apps** track.
Deadline: Wed 16 Dec 2026 06:59 WIB. Submission target: 15 Dec. The final Earn submit click is Yan's.

- Repo: https://github.com/naomi448/solsift
- APK (release v1.0.0): https://github.com/naomi448/solsift/releases/download/v1.0.0/solsift.apk
- Live proxy: https://solsift-proxy.vercel.app
- Demo video (1:47, recorded 6 Dec 2026, link sharing verified open — anyone with the link can view): https://drive.google.com/file/d/1bm2IxXL6bz6vnacrq5KMSIjRPdmnHSpb/view
- Fake Wallet (official, for the wallet flow): solana-mobile/mobile-wallet-adapter release
  `@solana-mobile/wallet-adapter-mobile@2.3.0`, asset `fakewallet-v1-release.apk`
  (SHA-256 550055426683c88aac246bef442bc8a37fe4986dca0b1ef475337dd7be6746e9 — verified against the
  solana-mobile CLI APK catalog pin).

## Demo video (≤ 3 minutes, silent + English captions is fine)

Record on the POCO X6 Pro, light theme (locked for submission materials), screen record at full
resolution. Everything below is already tested working on the phone (6 Dec 2026).

| # | Time | On screen | Caption (English) |
|---|------|-----------|-------------------|
| 1 | 0:00–0:15 | Open SolSift → Check tab, show the intro card | "SolSift — sift a Solana token before you trust it." |
| 2 | 0:15–0:45 | Tap **Wrapped SOL — established** → verdict card appears; scroll the evidence list slowly | "Paste or scan any mint. SolSift returns CLEAR / CAUTION / AVOID with a score and open, sourced reasons." |
| 3 | 0:45–1:05 | Point at the mint/freeze rows and the RPC cross-check line at the card's foot | "Every factor shows its evidence — and the mint and freeze authority are cross-checked on Solana RPC." |
| 4 | 1:05–1:30 | Back → tap **Just launched** example → its verdict (expected CAUTION/AVOID) | "A token launched minutes ago scores very differently — thin liquidity, young pool, concentrated holders." |
| 5 | 1:30–2:15 | Watchlist tab → **Connect Wallet** → choose Fake Wallet → approve → **Sign message to unlock** → approve → watchlist opens | "The watchlist is bound to your wallet address. Unlocking it is the only signature SolSift ever asks for — a plain-text message, never a transaction." |
| 6 | 2:15–2:40 | Add the Wrapped SOL mint → it appears in the list | "Your watchlist lives only on this device, keyed to the address that signed." |
| 7 | 2:40–2:55 | Check tab → scroll down → **Recent checks**: today's checks listed | "Every check is kept in on-device history." |
| 8 | 2:55–3:00 | Hold on the Check tab | "SolSift. Data by CoinGecko API. Read-only by design." |

Notes: if the phone was unlocked already, the wallet segment can start from a locked state by
removing the app data or reinstalling — the unlock is per-address, per-device. Do not show any real
wallet app in the video; Fake Wallet only.

## Submission copy (paste-ready)

**Name:** SolSift

**Tagline:** Sift a Solana token before you trust it — a CLEAR / CAUTION / AVOID verdict with open,
sourced evidence, in a native Solana Mobile app.

**What it does (short):** Paste or scan a Solana mint address and SolSift returns a verdict with a
score and the evidence behind every point: price, top-pool liquidity, pool age, holder concentration,
sell pressure, and the mint/freeze authority — cross-checked against Solana RPC itself. A wallet-bound
on-device watchlist (Mobile Wallet Adapter) and check history complete the app. Read-only by design:
no trading, no transactions, no funds ever move.

**How CoinGecko API is used:** CoinGecko is the entire evidence base. The app never calls CoinGecko
directly and never holds a key: a small server-side proxy in the repo (the only place the Pro key
exists) queries the CoinGecko Pro onchain API for Solana — token price/FDV/volume, token info
(security flags incl. mint/freeze authority, honeypot, gt_score), pools (liquidity, creation time),
top holders (concentration, LP-labelled holders excluded), top-pool trades (sell pressure), and new
pools (the "just launched" example). A fixed, published rubric in the repo turns that evidence into
the score; every deduction is shown on the verdict card with its source.

**How Solana Mobile is used:** SolSift is a native Android app scaffolded from the official Solana
Mobile template (`expo-kit-wallet`: Expo / React Native / Solana Kit). It uses Mobile Wallet Adapter
for exactly one flow: connect a wallet and sign one plain-text message to unlock the on-device
watchlist bound to that wallet address. That sign-message is the only signature the app ever requests
— it is not a transaction and cannot move funds; token checks themselves need no wallet at all. The
demo uses Solana Mobile's official Fake Wallet; any MWA wallet works. Mint/freeze authority is also
read directly from Solana RPC as an independent cross-check of the CoinGecko data.

**Links:** repo + APK + proxy as above. Screenshots: README (Check, verdict card, unlocked watchlist).
