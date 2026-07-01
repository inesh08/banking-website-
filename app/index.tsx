import { Redirect } from 'expo-router';

import { useAuthStore } from '../src/store/auth.store';

/**
 * Root path forwards based on auth state. The root _layout also enforces this,
 * but redirecting here too avoids a brief flash of the wrong screen.
 */
export default function Index() {
  const { user, initializing } = useAuthStore();
  // While the auth check runs, render nothing (the layout shows a spinner).
  if (initializing) return null;
  return <Redirect href={user ? '/(app)/dashboard' : '/(auth)/login'} />;
}
