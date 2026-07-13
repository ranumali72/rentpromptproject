'use client';

import { useEffect } from "react";
import { useSetCoinBalance } from "@/lib/userStore";

export function CoinBalanceProvider({
  initialBalance,
  children,
}: {
  initialBalance: number | null | undefined;
  children: React.ReactNode;
}) {
  const setCoinBalance = useSetCoinBalance();

  // Only seed when we actually have a server-provided balance. The root layout
  // renders from the JWT cookie seed, which carries no coinBalance, so it passes
  // null here — seeding 0 in that case would mark the balance "loaded" and show
  // a misleading "0.0" instead of the loading skeleton. A genuine 0 from an
  // authenticated fetch is still set correctly by the balance fetch paths.
  useEffect(() => {
    if (typeof initialBalance === "number") {
      setCoinBalance(initialBalance);
    }
  }, [initialBalance, setCoinBalance]);

  return <>{children}</>;
}
