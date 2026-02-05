import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { usePortfolioStore } from '@/src/store/portfolio-store'
import { formatUsd } from '@/src/utils/format'
import { generateAIResponse } from '@/src/services/gemini'

type ChatMessage = {
  id: string
  role: 'user' | 'ai'
  text: string
}

export default function InsightsScreen() {
  const holdings = usePortfolioStore((state) => state.holdings)
  const [prompt, setPrompt] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const scrollRef = useRef<ScrollView | null>(null)
  const tabBarHeight = useBottomTabBarHeight()
  const insets = useSafeAreaInsets()

  const holdingsSummary = useMemo(() => {
    if (!holdings.length) {
      return 'Your portfolio is empty.'
    }

    const topHolding = holdings[0]
    const totalCost = holdings.reduce(
      (total, holding) => total + holding.amount * holding.averageCostUsd,
      0
    )

    return `Top holding is ${topHolding.name}. Total cost basis is ${formatUsd(totalCost)}.`
  }, [holdings])

  const handlePromptChange = useCallback((value: string) => {
    setPrompt(value)
  }, [])

  const appendMessage = useCallback((message: ChatMessage) => {
    setMessages((prev) => [...prev, message])
  }, [])

  const handleSendPress = useCallback(async () => {
    const trimmed = prompt.trim()
    if (!trimmed || isLoading) {
      return
    }

    appendMessage({ id: `${Date.now()}-user`, role: 'user', text: trimmed })
    setPrompt('')
    setIsLoading(true)

    try {
      const response = await generateAIResponse(trimmed, holdingsSummary)
      appendMessage({
        id: `${Date.now()}-ai`,
        role: 'ai',
        text: response
      })
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to get AI response. Please check your API key.'
      appendMessage({
        id: `${Date.now()}-ai`,
        role: 'ai',
        text: `Error: ${errorMessage}`
      })
    } finally {
      setIsLoading(false)
    }
  }, [appendMessage, holdingsSummary, isLoading, prompt])

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true })
  }, [messages, isLoading])

  return (
    <SafeAreaView className="flex-1 bg-night">
      <ScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, 16),
          paddingBottom: tabBarHeight + 120,
          paddingHorizontal: 20
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-4">
          <View className="max-w-[80%] self-start rounded-2xl bg-surface/80 px-4 py-3">
            <Text className="text-sm text-white/80">
              Ask about allocation, risk flags, and rebalancing ideas.
            </Text>
          </View>
          {messages.map((message) => (
            <View
              key={message.id}
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${message.role === 'user'
                ? 'self-end bg-primary/80'
                : 'self-start bg-surface/80'
                }`}
            >
              <Text className="text-sm leading-6 text-white">{message.text}</Text>
            </View>
          ))}
          {isLoading ? (
            <View className="max-w-[70%] self-start rounded-2xl bg-surface/80 px-4 py-3">
              <Text className="text-sm text-white/70">Thinking…</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View
        className="border-t border-white/10 bg-night px-5"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: insets.bottom,
          paddingTop: 12,
        }}
      >
        <View className="flex-row items-end rounded-2xl bg-white/5 px-3 py-2">
          <TextInput
            value={prompt}
            onChangeText={handlePromptChange}
            placeholder="Ask CoinSight AI..."
            placeholderTextColor="rgba(255,255,255,0.4)"
            className="min-h-[40px] flex-1 text-sm text-white"
            multiline
          />
          <Pressable
            onPress={handleSendPress}
            className={`ml-3 rounded-full px-4 py-2 ${prompt.trim() ? 'bg-primary' : 'bg-primary/50'
              }`}
          >
            <Text className="text-xs font-semibold uppercase text-white">Send</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  )
}
