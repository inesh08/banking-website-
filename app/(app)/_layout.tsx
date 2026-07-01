import { Tabs } from 'expo-router';
import { Text } from 'react-native';

import { theme } from '../../src/lib/theme';

/** Simple emoji-tab bar (no icon lib needed, keeps Expo Go deps minimal). */
function TabIcon({ icon, color }: { icon: string; color: string }) {
  return <Text style={{ fontSize: 22, color }}>{icon}</Text>;
}

export default function AppLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: { paddingTop: 6, height: 60 },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <TabIcon icon="🏠" color={color} />,
        }}
      />
      <Tabs.Screen
        name="accounts"
        options={{
          title: 'Accounts',
          tabBarIcon: ({ color }) => <TabIcon icon="💳" color={color} />,
        }}
      />
    </Tabs>
  );
}
