import type { CoinMarket, PortfolioHolding } from '@/src/types/coin'

export function getTotalBalance(holdings: PortfolioHolding[], coins: CoinMarket[] | undefined) {
  if (!holdings.length) {
    return 0
  }

  const coinMap = new Map(coins?.map((coin) => [coin.id, coin]) ?? [])

  return holdings.reduce((total, holding) => {
    const coin = coinMap.get(holding.id)
    const price = coin?.current_price ?? holding.averageCostUsd
    return total + holding.amount * price
  }, 0)
}
