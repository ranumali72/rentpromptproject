'use client';

import { useEffect } from "react";
import { useSetCoinBalance } from "@/lib/userStore";

export function CoinBalanceProvider({ 
  initialBalance,
  children,
}: {
  initialBalance: number;
  children: React.ReactNode;
}) {
  const setCoinBalance = useSetCoinBalance();

  // ✅ Set initial server-side balance once
  useEffect(() => {
    setCoinBalance(initialBalance);
  }, [initialBalance, setCoinBalance]);

  return <>{children}</>;
}
