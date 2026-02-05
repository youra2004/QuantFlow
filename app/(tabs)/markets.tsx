import { ScrollView, Text, View } from 'react-native'
import { useMemo } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useGlobalMarket } from '@/src/hooks/use-global-market'
import { useTopCoins } from '@/src/hooks/use-top-coins'
import { formatCompact, formatPercent } from '@/src/utils/format'

export default function MarketsScreen() {
  const { data: globalData } = useGlobalMarket()
  const { data: coins } = useTopCoins()

  const marketStats = useMemo(() => {
    const data = globalData?.data
    if (!data) {
      return []
    }
    return [
      {
        label: 'Total Market Cap',
        value: `$${formatCompact(data.total_market_cap.usd)}`
      },
      {
        label: '24h Volume',
        value: `$${formatCompact(data.total_volume.usd)}`
      },
      {
        label: 'BTC Dominance',
        value: `${data.market_cap_percentage.btc.toFixed(2)}%`
      },
      {
        label: 'Market Change',
        value: formatPercent(data.market_cap_change_percentage_24h_usd)
      }
    ]
  }, [globalData])

  const movers = useMemo(() => {
    if (!coins?.length) {
      return { gainers: [], losers: [] }
    }
    const sorted = [...coins].sort(
      (a, b) => (b.price_change_percentage_24h ?? 0) - (a.price_change_percentage_24h ?? 0)
    )
    return {
      gainers: sorted.slice(0, 4),
      losers: sorted.slice(-4).reverse()
    }
  }, [coins])

  const marketPulse = useMemo(() => {
    if (!globalData?.data) {
      return 'Market data will appear once the feed syncs.'
    }
    const change = globalData.data.market_cap_change_percentage_24h_usd
    const direction = change >= 0 ? 'up' : 'down'
    return `Global market cap is ${direction} ${formatPercent(change)} today. Keep an eye on volume spikes for momentum shifts.`
  }, [globalData])

  return (
    <SafeAreaView className="flex-1 bg-night">
      <ScrollView className="flex-1" contentContainerClassName="px-5 pb-10 pt-6">
        <View className="gap-2">
          <Text className="text-2xl font-semibold text-white">Markets</Text>
          <Text className="text-sm text-white/60">
            A macro view of the crypto market with daily movers.
          </Text>
        </View>

      <View className="mt-6 rounded-3xl bg-surface/80 p-5">
        <Text className="text-sm uppercase text-white/50">Market Overview</Text>
        <View className="mt-4 flex-row flex-wrap">
          {marketStats.length ? (
            marketStats.map((stat) => (
              <View key={stat.label} className="w-1/2 pb-4 pr-4">
                <Text className="text-xs uppercase text-white/50">{stat.label}</Text>
                <Text className="mt-2 text-base font-semibold text-white">
                  {stat.value}
                </Text>
              </View>
            ))
          ) : (
            <Text className="mt-2 text-sm text-white/60">
              Loading market metrics...
            </Text>
          )}
        </View>
      </View>

      <View className="mt-6 rounded-3xl bg-surface/80 p-5">
        <Text className="text-sm uppercase text-white/50">Top Movers</Text>
        <View className="mt-4">
          <Text className="text-xs uppercase text-white/40">Gainers</Text>
          <View className="mt-3 gap-3">
            {movers.gainers.map((coin) => (
              <View key={coin.id} className="flex-row items-center justify-between">
                <Text className="text-sm text-white">{coin.name}</Text>
                <Text className="text-sm font-semibold text-success">
                  {formatPercent(coin.price_change_percentage_24h ?? 0)}
                </Text>
              </View>
            ))}
            {!movers.gainers.length ? (
              <Text className="text-sm text-white/60">Loading movers...</Text>
            ) : null}
          </View>
          <Text className="mt-5 text-xs uppercase text-white/40">Losers</Text>
          <View className="mt-3 gap-3">
            {movers.losers.map((coin) => (
              <View key={coin.id} className="flex-row items-center justify-between">
                <Text className="text-sm text-white">{coin.name}</Text>
                <Text className="text-sm font-semibold text-danger">
                  {formatPercent(coin.price_change_percentage_24h ?? 0)}
                </Text>
              </View>
            ))}
            {!movers.losers.length ? (
              <Text className="text-sm text-white/60">Loading movers...</Text>
            ) : null}
          </View>
        </View>
      </View>

        <View className="mt-6 rounded-3xl bg-surface/80 p-5">
          <Text className="text-sm uppercase text-white/50">Market Pulse</Text>
          <Text className="mt-3 text-sm leading-6 text-white/80">{marketPulse}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
