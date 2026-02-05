import { create } from 'zustand'
import type { PortfolioHolding } from '@/src/types/coin'

type PortfolioState = {
  holdings: PortfolioHolding[]
  setHoldings: (holdings: PortfolioHolding[]) => void
}

const sampleHoldings: PortfolioHolding[] = [
  {
    id: 'bitcoin',
    symbol: 'btc',
    name: 'Bitcoin',
    amount: 0.84,
    averageCostUsd: 28450
  },
  {
    id: 'ethereum',
    symbol: 'eth',
    name: 'Ethereum',
    amount: 6.2,
    averageCostUsd: 1850
  },
  {
    id: 'solana',
    symbol: 'sol',
    name: 'Solana',
    amount: 140,
    averageCostUsd: 92
  }
]

export const usePortfolioStore = create<PortfolioState>((set) => ({
  holdings: sampleHoldings,
  setHoldings: (holdings) => set({ holdings })
}))
