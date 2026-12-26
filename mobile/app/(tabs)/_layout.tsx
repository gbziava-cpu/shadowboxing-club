import { Redirect, Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../src/store/AppStore';
import { colors } from '../../src/constants/theme';

type IconName = keyof typeof Ionicons.glyphMap;
const icon = (name: IconName) => ({ color, size }: { color: any; size: number }) => <Ionicons name={name} color={color} size={size} />;

export default function TabsLayout() {
  const { state } = useStore();
  if (!state.user) return <Redirect href="/login" />;

  return (
    <Tabs id={undefined}
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700' },
        tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home') }} />
      <Tabs.Screen name="pass" options={{ title: 'My Pass', tabBarIcon: icon('qr-code') }} />
      <Tabs.Screen name="classes" options={{ title: 'Classes', tabBarIcon: icon('calendar') }} />
      <Tabs.Screen name="shop" options={{ title: 'Shop', headerShown: false, tabBarIcon: icon('bag-handle') }} />
      <Tabs.Screen name="chat" options={{ title: 'Community', tabBarIcon: icon('chatbubbles') }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: icon('menu') }} />
    </Tabs>
  );
}
