'use client';

import { CurrencyProvider } from '@/contexts/CurrencyContext';
import { CoinBalanceProvider } from '@/components/coin-balance-initializer';
import { Providers } from '@/components/Providers';
import { UserProvider } from '@/app/context/UserContext';

interface ClientProvidersProps {
  children: React.ReactNode;
  initialBalance: number;
}

export function ClientProviders({ children, initialBalance }: ClientProvidersProps) {
  return (
    <UserProvider>
      <CurrencyProvider>
        <CoinBalanceProvider initialBalance={initialBalance}>
          <Providers>
            {children}
          </Providers>
        </CoinBalanceProvider>
      </CurrencyProvider>
    </UserProvider>
  );
}
