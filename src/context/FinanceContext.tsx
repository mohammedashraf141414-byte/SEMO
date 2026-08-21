/**
 * @deprecated This file is kept for backward compatibility.
 * The actual state management has moved to Zustand stores in src/stores/.
 */
export { useFinance, DEFAULT_ACCOUNTS } from '../stores/financeStore';
export type { Account, AccountType, JournalLine, JournalEntry } from '../stores/financeStore';

import type { ReactNode } from 'react';
export function FinanceProvider({ children }: { children: ReactNode }) {
  return children;
}
