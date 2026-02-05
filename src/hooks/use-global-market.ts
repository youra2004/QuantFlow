import { useQuery } from '@tanstack/react-query'
import { fetchGlobalMarket } from '@/src/api/coingecko'

export function useGlobalMarket() {
  return useQuery({
    queryKey: ['global-market'],
    queryFn: fetchGlobalMarket,
    staleTime: 5 * 60 * 1000
  })
}
