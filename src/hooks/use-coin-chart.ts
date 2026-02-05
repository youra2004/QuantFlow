import { useQuery } from '@tanstack/react-query'
import { fetchCoinChart } from '@/src/api/coingecko'

export function useCoinChart(coinId: string | undefined, days: number) {
  return useQuery({
    queryKey: ['coin-chart', coinId, days],
    queryFn: () => fetchCoinChart(coinId ?? '', days),
    enabled: Boolean(coinId),
    staleTime: 5 * 60 * 1000
  })
}
