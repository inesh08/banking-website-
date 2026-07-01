import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { auth } from '../src/lib/firebase';
import { theme } from '../src/lib/theme';
import { fetchProfile } from '../src/services/auth.service';
import { useAuthStore } from '../src/store/auth.store';

export default function RootLayout() {
  const { user, initializing, setUser, setProfile, setInitializing } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  // Subscribe to Firebase auth state once.
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        const profile = await fetchProfile(fbUser.uid).catch(() => null);
        setProfile(profile);
      } else {
        setProfile(null);
      }
      setInitializing(false);
    });
    return unsub;
  }, [setUser, setProfile, setInitializing]);

  // Route protection: bounce between (auth) and (app) based on login state.
  useEffect(() => {
    if (initializing) return;
    const inAuthGroup = segments[0] === '(auth)';
    if (!user && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      router.replace('/(app)/dashboard');
    }
  }, [user, initializing, segments, router]);

  if (initializing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: theme.colors.bg }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(app)" />
      </Stack>
    </SafeAreaProvider>
  );
}
