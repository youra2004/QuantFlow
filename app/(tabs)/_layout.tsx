import { Feather } from '@expo/vector-icons'
import { Tabs } from 'expo-router'

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0b0b0f',
          borderTopColor: 'rgba(255,255,255,0.08)'
        },
        tabBarActiveTintColor: '#ffffff',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.5)'
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Feather name="home" color={color} size={size} />
        }}
      />
      <Tabs.Screen
        name="markets"
        options={{
          title: 'Markets',
          tabBarIcon: ({ color, size }) => <Feather name="bar-chart-2" color={color} size={size} />
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          title: 'AI Chat',
          tabBarIcon: ({ color, size }) => <Feather name="message-circle" color={color} size={size} />
        }}
      />
    </Tabs>
  )
}
