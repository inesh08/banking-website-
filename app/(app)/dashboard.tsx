import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AccountCard } from '../../src/components/AccountCard';
import { formatINR } from '../../src/lib/format';
import { theme } from '../../src/lib/theme';
import { signOut } from '../../src/services/auth.service';
import { useAccountStore } from '../../src/store/account.store';
import { useAuthStore } from '../../src/store/auth.store';

export default function Dashboard() {
  const { user, profile } = useAuthStore();
  const { accounts, loading, load, totalBalance } = useAccountStore();
  const router = useRouter();

  // Load accounts when the user is known.
  useEffect(() => {
    if (user) load(user.uid);
  }, [user, load]);

  const greetingName = profile?.firstName ?? user?.email?.split('@')[0] ?? 'there';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.hello}>Hello,</Text>
            <Text style={styles.name}>{greetingName} 👋</Text>
          </View>
          <Pressable onPress={() => signOut()} style={styles.signOut}>
            <Text style={styles.signOutText}>Sign out</Text>
          </Pressable>
        </View>

        {/* Total balance hero card */}
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>Total balance</Text>
          <Text style={styles.heroValue}>{formatINR(totalBalance())}</Text>
          <Text style={styles.heroSub}>
            Across {accounts.length} account{accounts.length === 1 ? '' : 's'}
          </Text>
        </View>

        {/* Quick actions */}
        <View style={styles.actions}>
          <Pressable style={styles.action} onPress={() => router.push('/(app)/accounts')}>
            <Text style={styles.actionIcon}>💳</Text>
            <Text style={styles.actionText}>Accounts</Text>
          </Pressable>
          <View style={styles.action}>
            <Text style={styles.actionIcon}>💸</Text>
            <Text style={[styles.actionText, styles.soon]}>Transfer</Text>
          </View>
          <View style={styles.action}>
            <Text style={styles.actionIcon}>📈</Text>
            <Text style={[styles.actionText, styles.soon]}>Deposits</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Your accounts</Text>
        {loading && accounts.length === 0 ? (
          <Text style={styles.muted}>Loading…</Text>
        ) : accounts.length === 0 ? (
          <Text style={styles.muted}>No accounts yet. Open one from the Accounts tab.</Text>
        ) : (
          accounts.map((a) => <AccountCard key={a.id} account={a} />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.bg },
  container: { padding: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hello: { fontSize: 15, color: theme.colors.textMuted },
  name: { fontSize: 24, fontWeight: '800', color: theme.colors.text },
  signOut: { paddingHorizontal: 12, paddingVertical: 8 },
  signOutText: { color: theme.colors.primary, fontWeight: '600' },
  hero: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius,
    padding: 22,
    marginTop: 18,
  },
  heroLabel: { color: '#DCE7FF', fontSize: 13 },
  heroValue: { color: '#fff', fontSize: 34, fontWeight: '800', marginTop: 6 },
  heroSub: { color: '#DCE7FF', fontSize: 13, marginTop: 4 },
  actions: { flexDirection: 'row', marginTop: 20, gap: 12 },
  action: {
    flex: 1,
    backgroundColor: theme.colors.card,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  actionIcon: { fontSize: 24 },
  actionText: { marginTop: 6, fontSize: 13, fontWeight: '600', color: theme.colors.text },
  soon: { color: theme.colors.textMuted },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text,
    marginTop: 26,
    marginBottom: 12,
  },
  muted: { color: theme.colors.textMuted, fontSize: 14 },
});
