import Constants from 'expo-constants'

// SolSift NEVER calls CoinGecko directly and NEVER holds an API key.
// It calls the SolSift proxy (see proxy/ in this repo), which keeps the
// CoinGecko Pro key on the server. The proxy URL is public configuration,
// not a secret: set EXPO_PUBLIC_PROXY_URL at build time, or
// expo.extra.proxyUrl in app.json for local development.
const PROXY_URL: string =
  process.env.EXPO_PUBLIC_PROXY_URL ??
  (Constants.expoConfig?.extra?.proxyUrl as string | undefined) ??
  'http://localhost:8787'

export type Verdict = 'AVOID' | 'CAUTION' | 'CLEAR'

export interface CheckFactor {
  detail: string
  label: string
  pts: number
  source: string
}

export interface CheckResult {
  at: string
  attribution: string
  crossCheck: {
    decimals: number
    freezeAuthorityRpc: string | null
    mintAuthorityRpc: string | null
    program: string
    supply: string
  } | null
  factors: CheckFactor[]
  mint: string
  score: number
  token: {
    fdvUsd: number | null
    imageUrl: string | null
    marketCapUsd: number | null
    name: string
    priceUsd: number | null
    symbol: string
    volumeH24: number | null
  }
  topPool: { address: string; createdAt: string; name: string; reserveUsd: number | null } | null
  verdict: Verdict
}

export interface ExampleToken {
  label: string
  mint: string
}

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/
export const isMintAddress = (s: string) => BASE58.test(s.trim())

export async function checkToken(mint: string): Promise<CheckResult> {
  const res = await fetch(`${PROXY_URL}/api/check?mint=${encodeURIComponent(mint.trim())}`)
  const body = (await res.json().catch(() => null)) as CheckResult | { error?: string } | null
  if (!res.ok || !body || 'error' in body) {
    throw new Error(
      (body && 'error' in body && body.error) ||
        `Proxy returned HTTP ${res.status}. Is the SolSift proxy reachable at ${PROXY_URL}?`,
    )
  }
  return body as CheckResult
}

export async function fetchExamples(): Promise<ExampleToken[]> {
  const res = await fetch(`${PROXY_URL}/api/examples`)
  if (!res.ok) throw new Error(`Proxy returned HTTP ${res.status}`)
  return (await res.json()) as ExampleToken[]
}

export { PROXY_URL }
