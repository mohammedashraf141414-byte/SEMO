import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

// ─── Types ───────────────────────────────────────────────
export type AccountType = 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
}

export interface JournalLine {
  accountId: string;
  debit: number;
  credit: number;
}

export interface JournalEntry {
  id: string;
  date: string;
  description: string;
  referenceId?: string;
  lines: JournalLine[];
}

interface FinanceState {
  accounts: Account[];
  journalEntries: JournalEntry[];
}

interface FinanceActions {
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'date'>) => void;
  getAccountBalance: (accountId: string) => number;
}

// ─── Default Accounts ────────────────────────────────────
export const DEFAULT_ACCOUNTS: Account[] = [
  { id: '1000', name: 'Cash', type: 'Asset' },
  { id: '1010', name: 'Bank Account', type: 'Asset' },
  { id: '1020', name: 'Cash with Courier', type: 'Asset' },
  { id: '1100', name: 'Accounts Receivable', type: 'Asset' },
  { id: '1200', name: 'Inventory', type: 'Asset' },
  { id: '2000', name: 'Accounts Payable', type: 'Liability' },
  { id: '2100', name: 'Sales Tax Payable', type: 'Liability' },
  { id: '3000', name: "Owner's Equity", type: 'Equity' },
  { id: '4000', name: 'Sales Revenue', type: 'Revenue' },
  { id: '4100', name: 'Shipping Revenue', type: 'Revenue' },
  { id: '5000', name: 'Cost of Goods Sold (COGS)', type: 'Expense' },
  { id: '5100', name: 'Shipping Expense', type: 'Expense' },
  { id: '5200', name: 'Marketing Expense', type: 'Expense' },
  { id: '5300', name: 'General Expenses', type: 'Expense' },
];

// ─── Helpers ─────────────────────────────────────────────
const STORAGE_KEY = 'semo_finance_entries';

const loadEntries = (): JournalEntry[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const persistEntries = (entries: JournalEntry[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (e) {
    console.warn('Could not save finance entries to localStorage:', e);
  }
};

// ─── Store ───────────────────────────────────────────────
export const useFinanceStore = create<FinanceState & FinanceActions>()(
  subscribeWithSelector((set, get) => ({
    accounts: DEFAULT_ACCOUNTS,
    journalEntries: loadEntries(),

    addJournalEntry: (entryData) => {
      const totalDebits = entryData.lines.reduce((sum, line) => sum + (line.debit || 0), 0);
      const totalCredits = entryData.lines.reduce((sum, line) => sum + (line.credit || 0), 0);

      if (Math.abs(totalDebits - totalCredits) > 0.01) {
        console.error(`Journal Entry unbalanced! Debits: ${totalDebits}, Credits: ${totalCredits}`);
        alert('Accounting Error: Debits must equal Credits.');
        return;
      }

      const newEntry: JournalEntry = {
        ...entryData,
        id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 5),
        date: new Date().toISOString(),
      };

      set((state) => ({
        journalEntries: [newEntry, ...state.journalEntries],
      }));
    },

    getAccountBalance: (accountId) => {
      const { accounts, journalEntries } = get();
      const account = accounts.find((a) => a.id === accountId);
      if (!account) return 0;

      let balance = 0;
      journalEntries.forEach((entry) => {
        entry.lines.forEach((line) => {
          if (line.accountId === accountId) {
            if (account.type === 'Asset' || account.type === 'Expense') {
              balance += line.debit;
              balance -= line.credit;
            } else {
              balance += line.credit;
              balance -= line.debit;
            }
          }
        });
      });

      return balance;
    },
  }))
);

// ─── Auto-persist ────────────────────────────────────────
useFinanceStore.subscribe(
  (state) => state.journalEntries,
  (entries) => persistEntries(entries)
);

// ─── Backward-compatible hook ────────────────────────────
export function useFinance() {
  const accounts = useFinanceStore((s) => s.accounts);
  const journalEntries = useFinanceStore((s) => s.journalEntries);
  const addJournalEntry = useFinanceStore((s) => s.addJournalEntry);
  const getAccountBalance = useFinanceStore((s) => s.getAccountBalance);

  return { accounts, journalEntries, addJournalEntry, getAccountBalance };
}
