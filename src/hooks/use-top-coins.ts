import { useQuery } from '@tanstack/react-query'
import { fetchTopCoins } from '@/src/api/coingecko'

export function useTopCoins() {
  return useQuery({
    queryKey: ['top-coins'],
    queryFn: fetchTopCoins,
    staleTime: 5 * 60 * 1000
  })
}
