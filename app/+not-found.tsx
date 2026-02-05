import { Link, Stack } from 'expo-router'
import { Text, View } from 'react-native'

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Oops!' }} />
      <View className="flex-1 items-center justify-center bg-night px-6">
        <Text className="text-lg font-semibold text-white">This screen is missing.</Text>
        <Link href="/" className="mt-4 rounded-full bg-white/10 px-4 py-2">
          <Text className="text-xs font-semibold uppercase text-white/80">
            Back to home
          </Text>
        </Link>
      </View>
    </>
  )
}
