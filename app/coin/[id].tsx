import { useMemo, useCallback, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { PriceChart } from '@/src/components/price-chart'
import { useCoinChart } from '@/src/hooks/use-coin-chart'
import { useTopCoins } from '@/src/hooks/use-top-coins'
import { formatCompact, formatPercent, formatUsd } from '@/src/utils/format'

const TIMEFRAMES = [
  { label: '1D', days: 1 },
  { label: '7D', days: 7 },
  { label: '1M', days: 30 }
]

export default function CoinDetailScreen() {
  const { id } = useLocalSearchParams()
  const coinId = typeof id === 'string' ? id : id?.[0]
  const [selectedDays, setSelectedDays] = useState(7)
  const { data: coins } = useTopCoins()
  const { data: chartData, isLoading } = useCoinChart(coinId, selectedDays)

  const coin = useMemo(
    () => coins?.find((entry) => entry.id === coinId),
    [coinId, coins]
  )

  const change = coin?.price_change_percentage_24h ?? 0
  const isPositive = change >= 0

  const handleSelectTimeframe = useCallback((days: number) => {
    setSelectedDays(days)
  }, [])

  const timeframeActions = useMemo(() => {
    const map = new Map<number, () => void>()
    TIMEFRAMES.forEach((timeframe) => {
      map.set(timeframe.days, () => handleSelectTimeframe(timeframe.days))
    })
    return map
  }, [handleSelectTimeframe])

  const noop = useCallback(() => {}, [])

  const timeframeButtons = useMemo(
    () =>
      TIMEFRAMES.map((timeframe) => ({
        ...timeframe,
        isActive: timeframe.days === selectedDays,
        onPress: timeframeActions.get(timeframe.days) ?? noop
      })),
    [noop, selectedDays, timeframeActions]
  )

  const stats = useMemo(
    () => [
      {
        label: 'Market Cap',
        value: coin?.market_cap ? `$${formatCompact(coin.market_cap)}` : '—'
      },
      {
        label: 'Volume (24h)',
        value: coin?.total_volume ? `$${formatCompact(coin.total_volume)}` : '—'
      },
      {
        label: 'Circulating Supply',
        value: coin?.circulating_supply ? formatCompact(coin.circulating_supply) : '—'
      }
    ],
    [coin]
  )

  return (
    <SafeAreaView className="flex-1 bg-night">
      <ScrollView className="flex-1" contentContainerClassName="px-5 pb-10">
        <View className="mt-4 rounded-3xl bg-surface/80 p-5">
          <Text className="text-lg font-semibold text-white">{coin?.name ?? 'Asset'}</Text>
          <Text className="mt-1 text-2xl font-semibold text-white">
            {formatUsd(coin?.current_price ?? 0)}
          </Text>
          <Text className={`mt-1 text-sm ${isPositive ? 'text-success' : 'text-danger'}`}>
            {formatPercent(change)} 24h
          </Text>
        </View>

      <View className="mt-6">
        <PriceChart data={chartData} isLoading={isLoading} />
      </View>

      <View className="mt-5 flex-row justify-between">
        {timeframeButtons.map((timeframe) => (
          <Pressable
            key={timeframe.days}
            onPress={timeframe.onPress}
            className={`mx-1 flex-1 items-center rounded-full py-3 ${
              timeframe.isActive ? 'bg-white/20' : 'bg-white/5'
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                timeframe.isActive ? 'text-white' : 'text-white/60'
              }`}
            >
              {timeframe.label}
            </Text>
          </Pressable>
        ))}
      </View>

        <View className="mt-6 rounded-3xl bg-surface/80 p-5">
          <Text className="text-sm uppercase text-white/50">Key Statistics</Text>
          <View className="mt-4 flex-row flex-wrap">
            {stats.map((stat) => (
              <View key={stat.label} className="w-1/2 pb-4 pr-4">
                <Text className="text-xs uppercase text-white/50">{stat.label}</Text>
                <Text className="mt-2 text-base font-semibold text-white">
                  {stat.value}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
