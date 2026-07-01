import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AccountCard } from '../../src/components/AccountCard';
import { Button } from '../../src/components/Button';
import { theme } from '../../src/lib/theme';
import { useAccountStore } from '../../src/store/account.store';
import { useAuthStore } from '../../src/store/auth.store';
import type { AccountType } from '../../src/types';

export default function Accounts() {
  const { user } = useAuthStore();
  const { accounts, loading, error, load, open } = useAccountStore();
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (user) load(user.uid);
  }, [user, load]);

  const handleOpen = (type: AccountType) => {
    if (!user) return;
    setOpening(true);
    open(user.uid, type)
      .catch((e) => Alert.alert('Could not open account', e?.message ?? 'Try again'))
      .finally(() => setOpening(false));
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Accounts</Text>

        {error && <Text style={styles.error}>{error}</Text>}

        {loading && accounts.length === 0 ? (
          <Text style={styles.muted}>Loading…</Text>
        ) : accounts.length === 0 ? (
          <Text style={styles.muted}>You have no accounts yet. Open one below.</Text>
        ) : (
          accounts.map((a) => <AccountCard key={a.id} account={a} />)
        )}

        <Text style={styles.sectionTitle}>Open a new account</Text>
        <View style={{ gap: 12 }}>
          <Button
            title="Open Savings account"
            onPress={() => handleOpen('SAVINGS')}
            loading={opening}
          />
          <Button
            title="Open Current account"
            variant="outline"
            onPress={() => handleOpen('CURRENT')}
            disabled={opening}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.bg },
  container: { padding: 20 },
  title: { fontSize: 24, fontWeight: '800', color: theme.colors.text, marginBottom: 18 },
  error: { color: theme.colors.danger, marginBottom: 12 },
  muted: { color: theme.colors.textMuted, fontSize: 14, marginBottom: 12 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text,
    marginTop: 24,
    marginBottom: 14,
  },
});
