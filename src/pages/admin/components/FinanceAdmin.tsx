import { useState } from 'react';
import { useFinance } from '../../../context/FinanceContext';
import { DollarSign, FileText, List, PieChart, Plus, ArrowUpRight, ArrowDownRight, RefreshCcw } from 'lucide-react';

type FinanceTab = 'overview' | 'journal' | 'accounts' | 'statements';

export default function FinanceAdmin() {
  const { accounts, journalEntries, getAccountBalance, addJournalEntry } = useFinance();
  const [activeTab, setActiveTab] = useState<FinanceTab>('overview');

  // Manual Entry State
  const [isAddingEntry, setIsAddingEntry] = useState(false);
  const [entryDescription, setEntryDescription] = useState('');
  const [entryLines, setEntryLines] = useState<{ accountId: string; debit: number; credit: number }[]>([
    { accountId: '1000', debit: 0, credit: 0 },
    { accountId: '5300', debit: 0, credit: 0 }
  ]);

  // Derived Metrics
  const totalRevenue = accounts.filter(a => a.type === 'Revenue').reduce((sum, a) => sum + getAccountBalance(a.id), 0);
  const totalExpenses = accounts.filter(a => a.type === 'Expense').reduce((sum, a) => sum + getAccountBalance(a.id), 0);
  const netIncome = totalRevenue - totalExpenses;
  const cashBalance = getAccountBalance('1000') + getAccountBalance('1010');

  const handleAddLine = () => {
    setEntryLines([...entryLines, { accountId: '1000', debit: 0, credit: 0 }]);
  };

  const handleLineChange = (index: number, field: string, value: string | number) => {
    const newLines = [...entryLines];
    newLines[index] = { ...newLines[index], [field]: value };
    setEntryLines(newLines);
  };

  const submitManualEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const totalDebits = entryLines.reduce((sum, l) => sum + Number(l.debit), 0);
    const totalCredits = entryLines.reduce((sum, l) => sum + Number(l.credit), 0);
    
    if (Math.abs(totalDebits - totalCredits) > 0.01) {
      alert(`Unbalanced entry! Debits: ${totalDebits}, Credits: ${totalCredits}`);
      return;
    }
    
    addJournalEntry({
      description: entryDescription,
      lines: entryLines.map(l => ({ ...l, debit: Number(l.debit), credit: Number(l.credit) }))
    });

    setIsAddingEntry(false);
    setEntryDescription('');
    setEntryLines([{ accountId: '1000', debit: 0, credit: 0 }, { accountId: '5300', debit: 0, credit: 0 }]);
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Financial Management</h2>
          <p className="text-sm text-gray-400">Professional Double-Entry Accounting System</p>
        </div>
        <div className="flex gap-2 bg-[#111] p-1 rounded-xl border border-white/10">
          {[
            { id: 'overview', label: 'Overview', icon: PieChart },
            { id: 'journal', label: 'Journal', icon: FileText },
            { id: 'accounts', label: 'Accounts', icon: List },
            { id: 'statements', label: 'Statements', icon: DollarSign },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as FinanceTab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id ? 'bg-primary text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <tab.icon size={16} />
              <span className="hidden md:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#111] border border-white/10 p-6 rounded-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <DollarSign size={64} />
              </div>
              <p className="text-sm text-gray-400 mb-2">Total Revenue</p>
              <h3 className="text-3xl font-bold text-green-400">{totalRevenue.toLocaleString()} EGP</h3>
              <div className="flex items-center gap-1 mt-4 text-xs text-green-500">
                <ArrowUpRight size={14} /> <span>Calculated from all sales</span>
              </div>
            </div>
            
            <div className="bg-[#111] border border-white/10 p-6 rounded-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <FileText size={64} />
              </div>
              <p className="text-sm text-gray-400 mb-2">Total Expenses</p>
              <h3 className="text-3xl font-bold text-red-400">{totalExpenses.toLocaleString()} EGP</h3>
              <div className="flex items-center gap-1 mt-4 text-xs text-red-500">
                <ArrowDownRight size={14} /> <span>Including COGS & Shipping</span>
              </div>
            </div>

            <div className="bg-[#111] border border-white/10 p-6 rounded-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <PieChart size={64} />
              </div>
              <p className="text-sm text-gray-400 mb-2">Net Income</p>
              <h3 className={`text-3xl font-bold ${netIncome >= 0 ? 'text-white' : 'text-red-500'}`}>
                {netIncome.toLocaleString()} EGP
              </h3>
              <div className="flex items-center gap-1 mt-4 text-xs text-primary">
                <RefreshCcw size={14} /> <span>Bottom Line Profit</span>
              </div>
            </div>
          </div>

          <div className="bg-[#111] border border-white/10 p-6 rounded-2xl">
            <h3 className="text-lg font-medium mb-4">Cash Position</h3>
            <p className="text-3xl font-bold">{cashBalance.toLocaleString()} EGP</p>
            <p className="text-sm text-gray-400 mt-2">Available cash and bank balances.</p>
          </div>
        </div>
      )}

      {activeTab === 'journal' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Journal Entries</h3>
            <button 
              onClick={() => setIsAddingEntry(!isAddingEntry)}
              className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Plus size={16} /> New Entry
            </button>
          </div>

          {isAddingEntry && (
            <form onSubmit={submitManualEntry} className="bg-[#111] border border-white/10 p-6 rounded-2xl space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Description</label>
                <input 
                  required
                  type="text" 
                  value={entryDescription}
                  onChange={e => setEntryDescription(e.target.value)}
                  placeholder="e.g. Paid Office Rent"
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:border-primary transition-colors"
                />
              </div>
              
              <div className="space-y-2">
                <div className="grid grid-cols-12 gap-2 text-xs font-medium text-gray-500 px-2">
                  <div className="col-span-6">Account</div>
                  <div className="col-span-3">Debit (DR)</div>
                  <div className="col-span-3">Credit (CR)</div>
                </div>
                {entryLines.map((line, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <div className="col-span-6">
                      <select 
                        value={line.accountId}
                        onChange={e => handleLineChange(idx, 'accountId', e.target.value)}
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-primary"
                      >
                        {accounts.map(acc => (
                          <option key={acc.id} value={acc.id}>{acc.id} - {acc.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-3">
                      <input 
                        type="number" min="0" step="0.01"
                        value={line.debit || ''}
                        onChange={e => handleLineChange(idx, 'debit', e.target.value)}
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-primary"
                      />
                    </div>
                    <div className="col-span-3">
                      <input 
                        type="number" min="0" step="0.01"
                        value={line.credit || ''}
                        onChange={e => handleLineChange(idx, 'credit', e.target.value)}
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-primary"
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between pt-4 border-t border-white/10">
                <button type="button" onClick={handleAddLine} className="text-xs text-primary hover:text-primary/80 font-medium">
                  + Add Line
                </button>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setIsAddingEntry(false)} className="px-4 py-2 text-sm text-gray-400 hover:text-white">Cancel</button>
                  <button type="submit" className="px-4 py-2 text-sm bg-white text-black font-medium rounded-lg hover:bg-gray-200 transition-colors">Post Entry</button>
                </div>
              </div>
            </form>
          )}

          <div className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="bg-black/50 text-gray-400 uppercase text-xs">
                <tr>
                  <th className="px-6 py-4 font-bold">Date & Ref</th>
                  <th className="px-6 py-4 font-bold">Account</th>
                  <th className="px-6 py-4 font-bold text-right">Debit</th>
                  <th className="px-6 py-4 font-bold text-right">Credit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {journalEntries.length === 0 && (
                  <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-500">No journal entries found.</td></tr>
                )}
                {journalEntries.map(entry => (
                  entry.lines.map((line, idx) => (
                    <tr key={`${entry.id}-${idx}`} className="hover:bg-white/[0.02] transition-colors">
                      {idx === 0 ? (
                        <td className="px-6 py-4 align-top" rowSpan={entry.lines.length}>
                          <div className="font-medium text-white">{new Date(entry.date).toLocaleDateString()}</div>
                          <div className="text-xs text-gray-500 mt-1">{entry.description}</div>
                          {entry.referenceId && <div className="text-[10px] text-primary/70 mt-1">Ref: {entry.referenceId}</div>}
                        </td>
                      ) : null}
                      <td className="px-6 py-4">
                        <span className={line.credit > 0 ? "ml-4" : ""}>
                          {accounts.find(a => a.id === line.accountId)?.name || line.accountId}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-mono">{line.debit > 0 ? line.debit.toLocaleString(undefined, {minimumFractionDigits: 2}) : ''}</td>
                      <td className="px-6 py-4 text-right font-mono text-gray-400">{line.credit > 0 ? line.credit.toLocaleString(undefined, {minimumFractionDigits: 2}) : ''}</td>
                    </tr>
                  ))
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'accounts' && (
        <div className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-white/10">
            <h3 className="text-lg font-medium">Chart of Accounts</h3>
            <p className="text-sm text-gray-400">Current balances for all ledger accounts.</p>
          </div>
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-black/50 text-gray-400 uppercase text-xs">
              <tr>
                <th className="px-6 py-4 font-bold">Code</th>
                <th className="px-6 py-4 font-bold">Account Name</th>
                <th className="px-6 py-4 font-bold">Type</th>
                <th className="px-6 py-4 font-bold text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {accounts.map(acc => {
                const bal = getAccountBalance(acc.id);
                return (
                  <tr key={acc.id} className="hover:bg-white/[0.02]">
                    <td className="px-6 py-4 font-mono text-gray-500">{acc.id}</td>
                    <td className="px-6 py-4 font-medium text-white">{acc.name}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded bg-white/5 text-[10px] uppercase">{acc.type}</span>
                    </td>
                    <td className="px-6 py-4 text-right font-mono font-medium">{bal.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'statements' && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Income Statement */}
          <div className="bg-[#111] border border-white/10 rounded-2xl p-6">
            <h3 className="text-lg font-medium text-white border-b border-white/10 pb-4 mb-4 text-center uppercase tracking-widest">Income Statement</h3>
            
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-bold text-gray-400 mb-2 border-b border-white/5 pb-1">Revenues</h4>
                {accounts.filter(a => a.type === 'Revenue').map(acc => (
                  <div key={acc.id} className="flex justify-between py-1">
                    <span>{acc.name}</span>
                    <span>{getAccountBalance(acc.id).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2 font-bold text-white border-t border-white/10 mt-2">
                  <span>Total Revenue</span>
                  <span>{totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-gray-400 mb-2 border-b border-white/5 pb-1">Expenses</h4>
                {accounts.filter(a => a.type === 'Expense').map(acc => {
                  const bal = getAccountBalance(acc.id);
                  if (bal === 0) return null;
                  return (
                    <div key={acc.id} className="flex justify-between py-1">
                      <span>{acc.name}</span>
                      <span>{bal.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                    </div>
                  );
                })}
                <div className="flex justify-between py-2 font-bold text-white border-t border-white/10 mt-2">
                  <span>Total Expenses</span>
                  <span>{totalExpenses.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </div>
              </div>

              <div className="flex justify-between py-3 font-bold text-lg text-primary border-t-2 border-white/20 mt-4">
                <span>Net Income</span>
                <span>{netIncome.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
              </div>
            </div>
          </div>

          {/* Balance Sheet Preview */}
          <div className="bg-[#111] border border-white/10 rounded-2xl p-6">
            <h3 className="text-lg font-medium text-white border-b border-white/10 pb-4 mb-4 text-center uppercase tracking-widest">Balance Sheet</h3>
            
            <div className="space-y-4 text-sm">
              {/* Assets */}
              <div>
                <h4 className="font-bold text-gray-400 mb-2 border-b border-white/5 pb-1">Assets</h4>
                {accounts.filter(a => a.type === 'Asset').map(acc => (
                  <div key={acc.id} className="flex justify-between py-1">
                    <span>{acc.name}</span>
                    <span>{getAccountBalance(acc.id).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2 font-bold text-white border-t border-white/10 mt-2">
                  <span>Total Assets</span>
                  <span>
                    {accounts.filter(a => a.type === 'Asset').reduce((sum, a) => sum + getAccountBalance(a.id), 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
                  </span>
                </div>
              </div>

              {/* Liabilities */}
              <div>
                <h4 className="font-bold text-gray-400 mb-2 border-b border-white/5 pb-1">Liabilities & Equity</h4>
                {accounts.filter(a => a.type === 'Liability').map(acc => (
                  <div key={acc.id} className="flex justify-between py-1">
                    <span>{acc.name}</span>
                    <span>{getAccountBalance(acc.id).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                  </div>
                ))}
                {accounts.filter(a => a.type === 'Equity').map(acc => (
                  <div key={acc.id} className="flex justify-between py-1">
                    <span>{acc.name}</span>
                    <span>{getAccountBalance(acc.id).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                  </div>
                ))}
                {/* Need to add Net Income to Equity for balance to tie out in this simple model */}
                <div className="flex justify-between py-1 text-primary">
                  <span>Current Year Earnings</span>
                  <span>{netIncome.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </div>
                
                <div className="flex justify-between py-2 font-bold text-white border-t border-white/10 mt-2">
                  <span>Total Liabilities & Equity</span>
                  <span>
                    {(
                      accounts.filter(a => a.type === 'Liability' || a.type === 'Equity').reduce((sum, a) => sum + getAccountBalance(a.id), 0) + netIncome
                    ).toLocaleString(undefined, {minimumFractionDigits: 2})}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
