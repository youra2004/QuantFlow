import PropTypes from 'prop-types'
import { useEffect } from 'react'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming
} from 'react-native-reanimated'

type SkeletonBlockProps = {
  className?: string
}

export function SkeletonBlock({ className = '' }: SkeletonBlockProps) {
  const opacity = useSharedValue(0.4)

  useEffect(() => {
    opacity.value = withRepeat(withTiming(1, { duration: 900 }), -1, true)
  }, [opacity])

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value
  }))

  return <Animated.View className={`bg-white/10 ${className}`} style={animatedStyle} />
}

SkeletonBlock.propTypes = {
  className: PropTypes.string
}

export function SkeletonList() {
  return (
    <Animated.View className="gap-4">
      <SkeletonBlock className="h-16 rounded-2xl" />
      <SkeletonBlock className="h-16 rounded-2xl" />
      <SkeletonBlock className="h-16 rounded-2xl" />
    </Animated.View>
  )
}
