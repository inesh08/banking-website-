import { StyleSheet, Text, View } from 'react-native';

import { formatINR, maskAccount } from '../lib/format';
import { theme } from '../lib/theme';
import type { Account } from '../types';

export function AccountCard({ account }: { account: Account }) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.type}>{account.type}</Text>
        <Text style={[styles.status, account.status !== 'ACTIVE' && styles.statusInactive]}>
          {account.status}
        </Text>
      </View>
      <Text style={styles.number}>{maskAccount(account.accountNumber)}</Text>
      <Text style={styles.balanceLabel}>Available balance</Text>
      <Text style={styles.balance}>{formatINR(account.balance)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  type: { fontSize: 13, fontWeight: '700', color: theme.colors.primary, letterSpacing: 0.5 },
  status: { fontSize: 11, fontWeight: '700', color: theme.colors.success },
  statusInactive: { color: theme.colors.danger },
  number: { fontSize: 15, color: theme.colors.textMuted, marginTop: 8, letterSpacing: 1 },
  balanceLabel: { fontSize: 12, color: theme.colors.textMuted, marginTop: 14 },
  balance: { fontSize: 26, fontWeight: '800', color: theme.colors.text, marginTop: 2 },
});
