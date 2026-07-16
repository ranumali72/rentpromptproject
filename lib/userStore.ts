import { create } from 'zustand';
import { getQueryClient } from '@/lib/queryClient';
import { USER_QUERY_KEY } from '@/app/context/UserContext';

interface CoinStore {
  coinBalance: number;
  balanceLoaded: boolean;
  isLoading: boolean;
  error: string | null;
  setCoinBalance: (amount: number) => void;
  incrementCoinBalance: (amount: number) => void;
  decrementCoinBalance: (amount: number) => void;
  fetchCoinBalance: () => Promise<void>;
}

// Keeps the shared "current user" query cache (read via useUser() across the
// app for affordability checks and dashboard displays) in lockstep with the
// balance shown in the header — whichever of the two is written to first.
// Without this, a spend/earn that only updates this Zustand store (as every
// generate/rent/purchase flow does today) would leave user.coinBalance frozen
// at its login-time value for the rest of the session.
function syncCoinBalanceIntoUserCache(balance: number) {
  // getQueryClient() always returns the same cached instance in the browser
  // (this file only ever runs client-side, via UI action handlers) — see
  // lib/queryClient.ts for why this can't be a plain module-level export.
  getQueryClient().setQueryData<any>(USER_QUERY_KEY, (prev: any) =>
    prev ? { ...prev, coinBalance: balance } : prev,
  );
}

export const useCoinStore = create<CoinStore>((set, get) => ({
  coinBalance: 0,
  // Stays false until a real balance is loaded from the server, so the UI can
  // show a skeleton instead of a misleading "0.0" while the value is unknown.
  balanceLoaded: false,
  isLoading: false,
  error: null,
  setCoinBalance: (amount) => {
    set({ coinBalance: amount, balanceLoaded: true });
    syncCoinBalanceIntoUserCache(amount);
  },
  incrementCoinBalance: (amount) => {
    set((state) => ({ coinBalance: state.coinBalance + amount, balanceLoaded: true }));
    syncCoinBalanceIntoUserCache(get().coinBalance);
  },
  decrementCoinBalance: (amount) => {
    set((state) => ({ coinBalance: Math.max(0, state.coinBalance - amount), balanceLoaded: true }));
    syncCoinBalanceIntoUserCache(get().coinBalance);
  },
  fetchCoinBalance: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, { credentials: 'include'});
      if (!res.ok) throw new Error('Failed to fetch coin balance');
      const data = await res.json();
      set({ coinBalance: data.data.coinBalance, isLoading: false, balanceLoaded: true });
      syncCoinBalanceIntoUserCache(data.data.coinBalance);
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
}));

// Convenience hooks with proper TypeScript return types
export const useCoinBalance = (): number => useCoinStore((state) => state.coinBalance);
export const useBalanceLoaded = (): boolean => useCoinStore((state) => state.balanceLoaded);
export const useSetCoinBalance = (): ((amount: number) => void) => useCoinStore((state) => state.setCoinBalance);
export const useIncrementCoinBalance = (): ((amount: number) => void) => useCoinStore((state) => state.incrementCoinBalance);
export const useDecrementCoinBalance = (): ((amount: number) => void) => useCoinStore((state) => state.decrementCoinBalance);
export const useFetchCoinBalance = (): (() => Promise<void>) => useCoinStore((state) => state.fetchCoinBalance);