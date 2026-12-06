import { createMMKV } from 'react-native-mmkv'

import type { CheckResult } from './proxy'

// On-device storage only (MMKV). The watchlist and history never leave the
// phone; the proxy is stateless and stores nothing.
const storage = createMMKV({ id: 'solsift-store' })

export interface HistoryEntry {
  at: string
  mint: string
  name: string
  score: number
  symbol: string
  verdict: CheckResult['verdict']
}

export interface WatchEntry {
  addedAt: string
  mint: string
  symbol: string
}

const HISTORY_KEY = 'solsift.history.v1'
const watchKey = (owner: string) => `solsift.watchlist.v1.${owner}`
const UNLOCK_KEY = 'solsift.unlocked-address.v1'

function read<T>(key: string): T[] {
  const raw = storage.getString(key)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as T[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export const historyStore = {
  add(result: CheckResult) {
    const entry: HistoryEntry = {
      at: result.at,
      mint: result.mint,
      name: result.token.name,
      score: result.score,
      symbol: result.token.symbol,
      verdict: result.verdict,
    }
    const next = [entry, ...read<HistoryEntry>(HISTORY_KEY).filter((e) => e.mint !== entry.mint)].slice(0, 50)
    storage.set(HISTORY_KEY, JSON.stringify(next))
    return next
  },
  clear() {
    storage.remove(HISTORY_KEY)
  },
  list(): HistoryEntry[] {
    return read<HistoryEntry>(HISTORY_KEY)
  },
}

export const watchlistStore = {
  add(owner: string, entry: WatchEntry) {
    const key = watchKey(owner)
    const next = [entry, ...read<WatchEntry>(key).filter((e) => e.mint !== entry.mint)]
    storage.set(key, JSON.stringify(next))
    return next
  },
  list(owner: string): WatchEntry[] {
    return read<WatchEntry>(watchKey(owner))
  },
  remove(owner: string, mint: string) {
    const key = watchKey(owner)
    const next = read<WatchEntry>(key).filter((e) => e.mint !== mint)
    storage.set(key, JSON.stringify(next))
    return next
  },
}

// The address that proved itself by signing the SolSift unlock message.
// Watchlists are stored per unlocked address, on this device only.
export const unlockStore = {
  get(): string | null {
    return storage.getString(UNLOCK_KEY) ?? null
  },
  set(address: string) {
    storage.set(UNLOCK_KEY, address)
  },
  clear() {
    storage.remove(UNLOCK_KEY)
  },
}
