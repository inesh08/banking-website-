import { create } from 'zustand';

import { fetchAccounts, openAccount } from '../services/account.service';
import type { Account, AccountType } from '../types';

interface AccountState {
  accounts: Account[];
  loading: boolean;
  error: string | null;
  load: (uid: string) => Promise<void>;
  open: (uid: string, type: AccountType) => Promise<void>;
  // Derived helper: total balance across all accounts.
  totalBalance: () => number;
}

export const useAccountStore = create<AccountState>((set, get) => ({
  accounts: [],
  loading: false,
  error: null,

  load: async (uid) => {
    set({ loading: true, error: null });
    try {
      const accounts = await fetchAccounts(uid);
      set({ accounts, loading: false });
    } catch (e) {
      set({
        loading: false,
        error: e instanceof Error ? e.message : 'Failed to load accounts',
      });
    }
  },

  open: async (uid, type) => {
    await openAccount(uid, type);
    // Refresh after opening.
    await get().load(uid);
  },

  totalBalance: () => get().accounts.reduce((sum, a) => sum + a.balance, 0),
}));
