import { Redirect, Stack } from 'expo-router';
import { useStore } from '../../src/store/AppStore';
import { colors } from '../../src/constants/theme';

// Only the owner can open anything under /admin.
export default function AdminLayout() {
  const { state } = useStore();
  if (!state.user) return <Redirect href="/login" />;
  if (state.user.role !== 'owner') return <Redirect href="/" />;

  return (
    <Stack id={undefined}
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Owner Dashboard' }} />
      <Stack.Screen name="members" options={{ title: 'Members' }} />
      <Stack.Screen name="classes" options={{ title: 'Class Schedule' }} />
      <Stack.Screen name="shop" options={{ title: 'Shop & Orders' }} />
      <Stack.Screen name="scan" options={{ title: 'Entrance Scanner' }} />
      <Stack.Screen name="content" options={{ title: 'Content & Settings' }} />
    </Stack>
  );
}
