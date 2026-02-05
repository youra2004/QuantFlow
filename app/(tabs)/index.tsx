import { useMemo, useCallback } from 'react'
import { FlatList, Pressable, Text, View } from 'react-native'
import type { ListRenderItemInfo } from 'react-native'
import { useRouter } from 'expo-router'
import { CoinListItem } from '@/src/components/coin-list-item'
import { SkeletonList } from '@/src/components/skeleton'
import { TotalBalanceCard } from '@/src/components/total-balance-card'
import { useTopCoins } from '@/src/hooks/use-top-coins'
import { usePortfolioStore } from '@/src/store/portfolio-store'
import type { CoinMarket } from '@/src/types/coin'
import { getTotalBalance } from '@/src/utils/portfolio'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function HomeScreen() {
  const router = useRouter()
  const holdings = usePortfolioStore((state) => state.holdings)
  const { data, isLoading, isError, error, refetch } = useTopCoins()

  const totalBalance = useMemo(
    () => getTotalBalance(holdings, data),
    [holdings, data]
  )

  const handleInsightsPress = useCallback(() => {
    router.push('/insights')
  }, [router])

  const coinActions = useMemo(() => {
    const map = new Map<string, () => void>()
    data?.forEach((coin) => {
      map.set(coin.id, () => router.push(`/coin/${coin.id}`))
    })
    return map
  }, [data, router])

  const noop = useCallback(() => { }, [])

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<CoinMarket>) => (
      <CoinListItem coin={item} onPress={coinActions.get(item.id) ?? noop} />
    ),
    [coinActions, noop]
  )

  const renderSeparator = useCallback(() => <View className="h-4" />, [])

  const errorMessage = useMemo(() => {
    if (!isError) {
      return ''
    }
    if (error instanceof Error) {
      return error.message || 'Unknown error'
    }
    return 'Unknown error'
  }, [error, isError])

  const renderHeader = useCallback(
    () => (
      <View className="gap-6 pb-6">
        <TotalBalanceCard totalBalance={totalBalance} isLoading={isLoading} />
        <View className="flex-row items-center justify-between">
          <Text className="text-lg font-semibold text-white">Top Assets</Text>
          <Pressable
            onPress={handleInsightsPress}
            className="rounded-full border border-primary/70 bg-primary/20 px-4 py-2"
          >
            <Text className="text-xs font-semibold uppercase text-white">
              AI Insights
            </Text>
          </Pressable>
        </View>
      </View>
    ),
    [handleInsightsPress, isLoading, totalBalance]
  )

  const renderEmpty = useCallback(
    () => (
      <View className="rounded-2xl bg-white/5 p-6">
        <Text className="text-base font-semibold text-white">No data yet</Text>
        <Text className="mt-2 text-sm text-white/60">
          We could not load the latest prices. {errorMessage || 'Try again.'}
        </Text>
        <Pressable
          onPress={() => refetch()}
          className="mt-4 items-center rounded-full bg-white/10 px-4 py-2"
        >
          <Text className="text-xs font-semibold uppercase text-white/80">
            Refresh
          </Text>
        </Pressable>
      </View>
    ),
    [errorMessage, refetch]
  )

  return (
    <SafeAreaView className="flex-1 bg-night px-5 pt-6">
      {isLoading ? (
        <View className="gap-6">
          <TotalBalanceCard totalBalance={totalBalance} isLoading />
          <SkeletonList />
        </View>
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={isError ? renderEmpty : null}
          contentContainerClassName="pb-12"
          ItemSeparatorComponent={renderSeparator}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  )
}
