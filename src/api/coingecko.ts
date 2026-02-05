import AsyncStorage from '@react-native-async-storage/async-storage'
import type { CoinChartResponse, CoinMarket, GlobalMarketResponse } from '@/src/types/coin'

const API_BASE = 'https://api.coingecko.com/api/v3'
const CACHE_PREFIX = 'coinsight:cache:'
const CACHE_TTL_MS = 5 * 60 * 1000

type CacheEntry<T> = {
  timestamp: number
  data: T
}

async function readCache<T>(key: string, ttlMs: number) {
  const raw = await AsyncStorage.getItem(`${CACHE_PREFIX}${key}`)
  if (!raw) {
    return null
  }

  const entry = JSON.parse(raw) as CacheEntry<T>
  const age = Date.now() - entry.timestamp
  if (age > ttlMs) {
    return null
  }

  return entry.data
}

async function readCacheAny<T>(key: string) {
  const raw = await AsyncStorage.getItem(`${CACHE_PREFIX}${key}`)
  if (!raw) {
    return null
  }
  const entry = JSON.parse(raw) as CacheEntry<T>
  return entry.data
}

async function writeCache<T>(key: string, data: T) {
  const payload: CacheEntry<T> = {
    timestamp: Date.now(),
    data
  }
  await AsyncStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(payload))
}

async function request<T>(url: string, cacheKey?: string): Promise<T> {
  if (cacheKey) {
    const cached = await readCache<T>(cacheKey, CACHE_TTL_MS)
    if (cached) {
      return cached
    }
  }

  let response: Response
  try {
    response = await fetch(url, {
      headers: {
        accept: 'application/json'
      }
    })
  } catch (error) {
    if (cacheKey) {
      const cached = await readCacheAny<T>(cacheKey)
      if (cached) {
        return cached
      }
    }
    throw error
  }

  if (!response.ok) {
    const message = await response.text()
    const isRateLimit = response.status === 429 || /rate limit/i.test(message)
    if (cacheKey && isRateLimit) {
      const cached = await readCacheAny<T>(cacheKey)
      if (cached) {
        return cached
      }
    }
    throw new Error(message || 'CoinGecko request failed')
  }

  const data = (await response.json()) as T
  if (cacheKey) {
    await writeCache(cacheKey, data)
  }

  return data
}

export function fetchTopCoins(): Promise<CoinMarket[]> {
  const url = `${API_BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=false&price_change_percentage=24h`
  return request<CoinMarket[]>(url, 'top-coins')
}

export function fetchCoinChart(coinId: string, days: number): Promise<CoinChartResponse> {
  const id = encodeURIComponent(coinId)
  const url = `${API_BASE}/coins/${id}/market_chart?vs_currency=usd&days=${days}`
  return request<CoinChartResponse>(url, `chart:${coinId}:${days}`)
}

export function fetchGlobalMarket(): Promise<GlobalMarketResponse> {
  const url = `${API_BASE}/global`
  return request<GlobalMarketResponse>(url, 'global')
}
