import PropTypes from 'prop-types'
import { useMemo } from 'react'
import { useWindowDimensions, View } from 'react-native'
import Svg, { Defs, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg'
import type { CoinChartResponse } from '@/src/types/coin'
import { SkeletonBlock } from '@/src/components/skeleton'

type PriceChartProps = {
  data?: CoinChartResponse
  isLoading?: boolean
}

export function PriceChart({ data, isLoading = false }: PriceChartProps) {
  const { width } = useWindowDimensions()
  const prices = data?.prices ?? []
  const svgWidth = Math.max(width - 64, 240)
  const svgHeight = 200
  const chartPaddingRight = 48
  const chartPaddingBottom = 22
  const chartPaddingTop = 8
  const chartWidth = svgWidth - chartPaddingRight
  const chartHeight = svgHeight - chartPaddingBottom - chartPaddingTop

  const points = useMemo(() => {
    if (!prices.length) {
      return []
    }

    const priceValues = prices.map(([, price]) => price)
    const min = Math.min(...priceValues)
    const max = Math.max(...priceValues)
    const range = max - min || 1

    return prices.map(([, price], index) => {
      const x = (index / Math.max(prices.length - 1, 1)) * chartWidth
      const y = chartPaddingTop + chartHeight - ((price - min) / range) * chartHeight
      return { x, y }
    })
  }, [chartHeight, chartPaddingTop, chartWidth, prices])

  const path = useMemo(() => {
    if (!points.length) {
      return ''
    }
    return points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x},${point.y}`).join(' ')
  }, [points])

  const areaPath = useMemo(() => {
    if (!points.length) {
      return ''
    }
    const line = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x},${point.y}`).join(' ')
    const bottomY = chartPaddingTop + chartHeight
    return `${line} L ${chartWidth},${bottomY} L 0,${bottomY} Z`
  }, [chartHeight, chartPaddingTop, chartWidth, points])

  const yTicks = useMemo(() => {
    if (!prices.length) {
      return []
    }
    const priceValues = prices.map(([, price]) => price)
    const min = Math.min(...priceValues)
    const max = Math.max(...priceValues)
    const steps = 4
    const values = Array.from({ length: steps }, (_, index) => {
      return min + (index / (steps - 1)) * (max - min)
    }).reverse()
    return values.map((value, index) => ({
      value,
      y: chartPaddingTop + (index / (steps - 1)) * chartHeight
    }))
  }, [chartHeight, chartPaddingTop, prices])

  const xTicks = useMemo(() => {
    if (!prices.length) {
      return []
    }
    const timestamps = prices.map(([timestamp]) => timestamp)
    const start = timestamps[0]
    const end = timestamps[timestamps.length - 1]
    const spanDays = (end - start) / (24 * 60 * 60 * 1000)
    const steps = 4
    return Array.from({ length: steps }, (_, index) => {
      const ratio = index / (steps - 1)
      const pointIndex = Math.round(ratio * (prices.length - 1))
      const timestamp = timestamps[pointIndex]
      const date = new Date(timestamp)
      const label =
        spanDays <= 1
          ? date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
          : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      return {
        label,
        x: ratio * chartWidth
      }
    })
  }, [chartWidth, prices])

  const formatAxisValue = useMemo(() => {
    return (value: number) => {
      if (value < 1) {
        return `$${value.toFixed(4)}`
      }
      if (value < 1000) {
        return `$${value.toFixed(2)}`
      }
      return `$${new Intl.NumberFormat('en-US', {
        notation: 'compact',
        maximumFractionDigits: 2
      }).format(value)}`
    }
  }, [])

  if (isLoading) {
    return <SkeletonBlock className="h-56 rounded-2xl" />
  }

  if (!prices.length) {
    return <View className="h-56 rounded-2xl bg-white/5" />
  }

  return (
    <View className="rounded-2xl bg-white/5 p-4">
      <Svg width="100%" height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
        <Defs>
          <LinearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#7c5cff" stopOpacity="0.35" />
            <Stop offset="100%" stopColor="#7c5cff" stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Path d={areaPath} fill="url(#chartGradient)" />
        <Path d={path} stroke="#7c5cff" strokeWidth={2} fill="none" />
        {yTicks.map((tick) => (
          <SvgText
            key={`y-${tick.value}`}
            x={chartWidth + 8}
            y={tick.y + 4}
            fill="rgba(255,255,255,0.5)"
            fontSize={10}
          >
            {formatAxisValue(tick.value)}
          </SvgText>
        ))}
        {xTicks.map((tick) => (
          <SvgText
            key={`x-${tick.label}-${tick.x}`}
            x={tick.x}
            y={svgHeight - 4}
            fill="rgba(255,255,255,0.5)"
            fontSize={10}
            textAnchor="middle"
          >
            {tick.label}
          </SvgText>
        ))}
      </Svg>
    </View>
  )
}

PriceChart.propTypes = {
  data: PropTypes.shape({
    prices: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.number.isRequired).isRequired)
  }),
  isLoading: PropTypes.bool
}
