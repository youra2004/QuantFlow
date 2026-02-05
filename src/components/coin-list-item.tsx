import PropTypes from 'prop-types'
import { Image, Pressable, Text, View } from 'react-native'
import type { CoinMarket } from '@/src/types/coin'
import { formatPercent, formatUsd } from '@/src/utils/format'

type CoinListItemProps = {
  coin: CoinMarket
  onPress: () => void
}

export function CoinListItem({ coin, onPress }: CoinListItemProps) {
  const change = coin.price_change_percentage_24h ?? 0
  const isPositive = change >= 0

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center justify-between rounded-2xl bg-surface/80 px-4 py-3"
    >
      <View className="flex-row items-center">
        <Image source={{ uri: coin.image }} className="h-10 w-10 rounded-full" />
        <View className="ml-3">
          <Text className="text-base font-semibold text-white">{coin.name}</Text>
          <Text className="text-xs uppercase text-white/50">{coin.symbol}</Text>
        </View>
      </View>
      <View className="items-end">
        <Text className="text-sm font-semibold text-white">
          {formatUsd(coin.current_price)}
        </Text>
        <Text className={`text-xs ${isPositive ? 'text-success' : 'text-danger'}`}>
          {formatPercent(change)}
        </Text>
      </View>
    </Pressable>
  )
}

CoinListItem.propTypes = {
  coin: PropTypes.shape({
    id: PropTypes.string.isRequired,
    symbol: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    image: PropTypes.string.isRequired,
    current_price: PropTypes.number.isRequired,
    price_change_percentage_24h: PropTypes.number,
    market_cap_rank: PropTypes.number.isRequired
  }).isRequired,
  onPress: PropTypes.func.isRequired
}
