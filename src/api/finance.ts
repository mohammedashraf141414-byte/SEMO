/**
 * Finance API Layer
 */

import { useFinanceStore, type JournalEntry, type Account } from '../stores/financeStore';

export async function fetchAccounts(): Promise<Account[]> {
  await new Promise((r) => setTimeout(r, 30));
  return useFinanceStore.getState().accounts;
}

export async function fetchJournalEntries(): Promise<JournalEntry[]> {
  await new Promise((r) => setTimeout(r, 50));
  return useFinanceStore.getState().journalEntries;
}

export async function getAccountBalance(accountId: string): Promise<number> {
  await new Promise((r) => setTimeout(r, 30));
  return useFinanceStore.getState().getAccountBalance(accountId);
}

export async function addJournalEntry(entry: Omit<JournalEntry, 'id' | 'date'>): Promise<void> {
  await new Promise((r) => setTimeout(r, 100));
  useFinanceStore.getState().addJournalEntry(entry);
}

export const financeKeys = {
  accounts: ['finance', 'accounts'] as const,
  entries: ['finance', 'entries'] as const,
  balance: (accountId: string) => ['finance', 'balance', accountId] as const,
};
