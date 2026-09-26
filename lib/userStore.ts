import { create } from 'zustand';
import { getQueryClient } from '@/lib/queryClient';
import { USER_QUERY_KEY, fetchMe } from '@/app/context/UserContext';

interface CoinStore {
  coinBalance: number;
  // The discounted portion of coinBalance — spendable on generation/listings/etc., but
  // excluded from both payout (Payout/beforeChange.ts) and bounty funding (bounty hooks).
  nonWithdrawableBalance: number;
  balanceLoaded: boolean;
  isLoading: boolean;
  error: string | null;
  setCoinBalance: (amount: number) => void;
  setNonWithdrawableBalance: (amount: number) => void;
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
  nonWithdrawableBalance: 0,
  // Stays false until a real balance is loaded from the server, so the UI can
  // show a skeleton instead of a misleading "0.0" while the value is unknown.
  balanceLoaded: false,
  isLoading: false,
  error: null,
  setCoinBalance: (amount) => {
    set({ coinBalance: amount, balanceLoaded: true });
    syncCoinBalanceIntoUserCache(amount);
  },
  setNonWithdrawableBalance: (amount) => {
    set({ nonWithdrawableBalance: amount });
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
      // A fresh /meapi through the shared "current user" query: it shares an
      // in-flight request with any other caller (e.g. refreshUser() fired in the
      // same handler) and refreshes the whole cached user, coinBalance included.
      const user: any = await getQueryClient().fetchQuery({
        queryKey: USER_QUERY_KEY,
        queryFn: fetchMe,
        staleTime: 0,
      });
      set({
        coinBalance: user.coinBalance,
        nonWithdrawableBalance: user.nonWithdrawableBalance || 0,
        isLoading: false,
        balanceLoaded: true,
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
}));

// Convenience hooks with proper TypeScript return types
export const useCoinBalance = (): number => useCoinStore((state) => state.coinBalance);
export const useNonWithdrawableBalance = (): number => useCoinStore((state) => state.nonWithdrawableBalance);
// What's actually spendable outside generation/listings/etc. — bounty funding excludes
// discounted joules the same way payout does. Never negative.
export const useWithdrawableBalance = (): number =>
  useCoinStore((state) => Math.max(0, state.coinBalance - state.nonWithdrawableBalance));
export const useBalanceLoaded = (): boolean => useCoinStore((state) => state.balanceLoaded);
export const useSetCoinBalance = (): ((amount: number) => void) => useCoinStore((state) => state.setCoinBalance);
export const useSetNonWithdrawableBalance = (): ((amount: number) => void) => useCoinStore((state) => state.setNonWithdrawableBalance);
export const useIncrementCoinBalance = (): ((amount: number) => void) => useCoinStore((state) => state.incrementCoinBalance);
export const useDecrementCoinBalance = (): ((amount: number) => void) => useCoinStore((state) => state.decrementCoinBalance);
export const useFetchCoinBalance = (): (() => Promise<void>) => useCoinStore((state) => state.fetchCoinBalance);