import { LinearGradient } from 'expo-linear-gradient'
import PropTypes from 'prop-types'
import { Text, View } from 'react-native'
import { formatUsd } from '@/src/utils/format'

type TotalBalanceCardProps = {
  totalBalance: number
  isLoading?: boolean
}

export function TotalBalanceCard({ totalBalance, isLoading = false }: TotalBalanceCardProps) {
  return (
    <LinearGradient
      colors={['#3c1b5a', '#1d365c']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ borderRadius: 24, padding: 16 }}
    >
      <Text className="text-sm uppercase tracking-widest text-white/70">Total Balance</Text>
      <View className="mt-3">
        {isLoading ? (
          <View className="h-10 w-40 rounded-full bg-white/20" />
        ) : (
          <Text className="text-3xl font-semibold text-white">
            {formatUsd(totalBalance)}
          </Text>
        )}
      </View>
      <Text className="mt-2 text-sm text-white/80">Portfolio value across holdings</Text>
    </LinearGradient>
  )
}

TotalBalanceCard.propTypes = {
  totalBalance: PropTypes.number.isRequired,
  isLoading: PropTypes.bool
}
