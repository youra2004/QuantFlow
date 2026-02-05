export type CoinMarket = {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  price_change_percentage_24h: number | null
  market_cap_rank: number
  market_cap: number
  total_volume: number
  circulating_supply: number
}

export type CoinChartResponse = {
  prices: [number, number][]
}

export type GlobalMarketResponse = {
  data: {
    total_market_cap: {
      usd: number
    }
    total_volume: {
      usd: number
    }
    market_cap_percentage: {
      btc: number
      eth: number
    }
    market_cap_change_percentage_24h_usd: number
  }
}

export type PortfolioHolding = {
  id: string
  symbol: string
  name: string
  amount: number
  averageCostUsd: number
}
