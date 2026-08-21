import { useState } from 'react';
import { Plus, Trash2, Edit2, Ticket, Percent, Banknote, Search, User, Gift } from 'lucide-react';
import { usePromo, type PromoCode } from '../../../context/PromoContext';

export default function PromoCodesAdmin() {
  const { promoCodes, addPromo, updatePromo, deletePromo, voucherConfig, updateVoucherConfig, generateManualVoucher } = usePromo();

  const generalPromos = promoCodes.filter(p => !p.isVoucher);
  const vouchers = promoCodes.filter(p => p.isVoucher);

  const [activeTab, setActiveTab] = useState<'promos' | 'vouchers'>('promos');
  const [isCreating, setIsCreating] = useState(false);
  const [isCreatingVoucher, setIsCreatingVoucher] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    code: '',
    type: 'percentage' as 'percentage' | 'fixed',
    value: 10,
    usageLimit: 0,
    isActive: true,
  });

  const [voucherData, setVoucherData] = useState({
    userEmail: '',
    value: 100,
  });

  const [searchTerm, setSearchTerm] = useState('');

  const resetForm = () => {
    setIsCreating(false);
    setEditingId(null);
    setFormData({
      code: '',
      type: 'percentage',
      value: 10,
      usageLimit: 0,
      isActive: true,
    });
  };

  const handleSave = () => {
    if (!formData.code || formData.value <= 0) {
      return alert('Please enter a valid code and value.');
    }

    if (editingId) {
      updatePromo(editingId, formData);
    } else {
      addPromo({
        id: Date.now().toString(),
        code: formData.code.toUpperCase(),
        type: formData.type,
        value: formData.value,
        usageLimit: formData.usageLimit,
        isActive: formData.isActive,
        timesUsed: 0,
        isVoucher: false,
      });
    }
    resetForm();
  };

  const handleAssignVoucher = () => {
    if (!voucherData.userEmail || voucherData.value <= 0) {
      return alert('Please enter a valid email and voucher value.');
    }
    // Using generateManualVoucher from context is cleaner, or we can use addPromo directly if we bring the logic here.
    // Since we added generateManualVoucher to the context, let's destructure it and use it.
    generateManualVoucher(voucherData.userEmail.trim().toLowerCase(), voucherData.value);
    setIsCreatingVoucher(false);
    setVoucherData({ userEmail: '', value: 100 });
  };

  const startEdit = (promo: PromoCode) => {
    setEditingId(promo.id);
    setFormData({
      code: promo.code,
      type: promo.type,
      value: promo.value,
      usageLimit: promo.usageLimit,
      isActive: promo.isActive,
    });
    setIsCreating(true);
  };

  const filteredVouchers = vouchers.filter(v => 
    v.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (v.customerPhone && v.customerPhone.includes(searchTerm)) ||
    (v.userEmail && v.userEmail.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Promo Codes & Vouchers</h2>
          <p className="text-sm text-gray-400">Manage discount codes and automated customer vouchers.</p>
        </div>
        {activeTab === 'promos' && !isCreating && (
          <button 
            onClick={() => { resetForm(); setIsCreating(true); }}
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-[0_0_15px_rgba(171,85,247,0.3)] hover:scale-105"
          >
            <Plus size={16} />
            Create Promo Code
          </button>
        )}
        {activeTab === 'vouchers' && !isCreatingVoucher && (
          <button 
            onClick={() => setIsCreatingVoucher(true)}
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-[0_0_15px_rgba(171,85,247,0.3)] hover:scale-105"
          >
            <Gift size={16} />
            Give Voucher
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-[#111] border border-white/10 rounded-xl w-max">
        <button
          onClick={() => { setActiveTab('promos'); setIsCreating(false); }}
          className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
            activeTab === 'promos' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Ticket size={16} /> Promo Codes
        </button>
        <button
          onClick={() => { setActiveTab('vouchers'); setIsCreating(false); }}
          className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
            activeTab === 'vouchers' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Banknote size={16} /> Customer Vouchers
        </button>
      </div>

      {/* Content */}
      {activeTab === 'promos' ? (
        isCreating ? (
          <div className="bg-[#111] border border-white/10 rounded-3xl p-6 md:p-8 animate-in fade-in max-w-2xl">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Ticket className="text-primary" /> {editingId ? 'Edit Promo Code' : 'Create Promo Code'}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5">Promo Code</label>
                <input 
                  type="text" 
                  value={formData.code} 
                  onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary/50 uppercase font-mono"
                  placeholder="e.g. SUMMER2026"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Discount Type</label>
                  <div className="flex gap-2 p-1 bg-black/50 border border-white/10 rounded-xl">
                    <button
                      onClick={() => setFormData({...formData, type: 'percentage'})}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1 ${
                        formData.type === 'percentage' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <Percent size={14} /> %
                    </button>
                    <button
                      onClick={() => setFormData({...formData, type: 'fixed'})}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1 ${
                        formData.type === 'fixed' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <Banknote size={14} /> EGP
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Discount Value</label>
                  <input 
                    type="number" min="0"
                    value={formData.value} 
                    onChange={e => setFormData({...formData, value: Number(e.target.value)})}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5">Usage Limit (0 for unlimited)</label>
                <input 
                  type="number" min="0"
                  value={formData.usageLimit} 
                  onChange={e => setFormData({...formData, usageLimit: Number(e.target.value)})}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary/50"
                  placeholder="e.g. 100 uses only"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})} />
                  <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  <span className="ml-3 text-sm font-medium text-white">Active</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-white/5">
                <button onClick={resetForm} className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white transition-colors">Cancel</button>
                <button onClick={handleSave} className="px-6 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-bold transition-all shadow-[0_0_15px_rgba(171,85,247,0.3)]">
                  {editingId ? 'Update Promo' : 'Save Promo'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {generalPromos.map(promo => (
              <div key={promo.id} className={`bg-[#111] border ${promo.isActive ? 'border-primary/30' : 'border-white/10'} rounded-2xl p-5 relative group transition-colors`}>
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-primary/10 border border-primary/20 px-3 py-1 rounded-lg">
                    <span className="font-mono font-bold text-primary tracking-wider">{promo.code}</span>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => startEdit(promo)} className="text-gray-500 hover:text-primary p-1.5 bg-white/5 rounded-lg"><Edit2 size={14} /></button>
                    <button onClick={() => deletePromo(promo.id)} className="text-gray-500 hover:text-red-400 p-1.5 bg-white/5 rounded-lg"><Trash2 size={14} /></button>
                  </div>
                </div>
                
                <div className="space-y-2 mb-4">
                  <p className="text-sm text-gray-300">
                    <span className="text-gray-500 mr-2">Discount:</span> 
                    <span className="font-bold text-white">{promo.value}{promo.type === 'percentage' ? '%' : ' EGP'}</span>
                  </p>
                  <p className="text-sm text-gray-300">
                    <span className="text-gray-500 mr-2">Uses:</span> 
                    {promo.timesUsed} {promo.usageLimit > 0 ? `/ ${promo.usageLimit}` : '(Unlimited)'}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={promo.isActive} onChange={(e) => updatePromo(promo.id, { isActive: e.target.checked })} />
                    <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                    <span className="ml-2 text-xs font-medium text-gray-400">{promo.isActive ? 'Active' : 'Paused'}</span>
                  </label>
                </div>
              </div>
            ))}
            {generalPromos.length === 0 && (
              <div className="col-span-full py-12 text-center border-2 border-dashed border-white/10 rounded-3xl">
                <Ticket size={48} className="text-gray-600 mx-auto mb-4 opacity-50" />
                <p className="text-sm font-medium text-gray-400">No promo codes created yet</p>
              </div>
            )}
          </div>
        )
      ) : (
        /* Vouchers Tab */
        <div className="space-y-6">
          {/* Voucher Settings */}
          <div className="bg-[#111] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white mb-1">Voucher Automation Settings</h3>
                <p className="text-xs text-gray-400">Configure when and how much to reward loyal customers automatically.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={voucherConfig.isActive} 
                  onChange={e => updateVoucherConfig({ isActive: e.target.checked })} 
                />
                <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
            
            <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 transition-opacity ${!voucherConfig.isActive ? 'opacity-50 pointer-events-none' : ''}`}>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5">Orders Required</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="number" min="1"
                    value={voucherConfig.ordersThreshold}
                    onChange={e => updateVoucherConfig({ ordersThreshold: Number(e.target.value) })}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary/50"
                  />
                  <span className="text-sm text-gray-500 shrink-0">Orders</span>
                </div>
                <p className="text-[10px] text-gray-500 mt-1">A voucher will be generated on their Nth order.</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5">Voucher Value (EGP)</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="number" min="0"
                    value={voucherConfig.discountValue}
                    onChange={e => updateVoucherConfig({ discountValue: Number(e.target.value) })}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary/50"
                  />
                  <span className="text-sm text-gray-500 shrink-0">EGP</span>
                </div>
                <p className="text-[10px] text-gray-500 mt-1">The fixed amount discounted from their next order.</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h3 className="text-lg font-bold text-white">Generated Vouchers</h3>
            <div className="flex items-center bg-[#111] border border-white/10 rounded-xl px-4 py-2 focus-within:border-primary/50 transition-colors w-full md:w-80">
              <Search size={16} className="text-gray-500 mr-3 shrink-0" />
              <input 
                type="text" 
                placeholder="Search by code, phone or email..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="bg-transparent border-none outline-none text-sm text-white w-full placeholder:text-gray-600"
              />
            </div>
          </div>

          {isCreatingVoucher && (
            <div className="bg-[#111] border border-white/10 rounded-3xl p-6 md:p-8 animate-in fade-in max-w-2xl">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Gift className="text-primary" /> Give Voucher to User
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">User Email</label>
                  <div className="relative">
                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input 
                      type="email" 
                      value={voucherData.userEmail} 
                      onChange={e => setVoucherData({...voucherData, userEmail: e.target.value})}
                      className="w-full bg-black/50 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary/50"
                      placeholder="customer@example.com"
                    />
                  </div>
                  <p className="text-[10px] text-gray-500 mt-1">This voucher will appear directly in this user's account.</p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Voucher Value (EGP)</label>
                  <div className="relative">
                    <Banknote size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input 
                      type="number" min="1"
                      value={voucherData.value} 
                      onChange={e => setVoucherData({...voucherData, value: Number(e.target.value)})}
                      className="w-full bg-black/50 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary/50"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end gap-3 pt-6 border-t border-white/5">
                  <button onClick={() => setIsCreatingVoucher(false)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white transition-colors">Cancel</button>
                  <button onClick={handleAssignVoucher} className="px-6 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-bold transition-all shadow-[0_0_15px_rgba(171,85,247,0.3)]">
                    Give Voucher
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-white/5 border-b border-white/10 text-xs uppercase text-gray-400">
                  <tr>
                    <th className="px-6 py-4 font-medium">Voucher Code</th>
                    <th className="px-6 py-4 font-medium">Assigned To</th>
                    <th className="px-6 py-4 font-medium">Value</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredVouchers.map(voucher => (
                    <tr key={voucher.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-mono text-primary bg-primary/10 px-2 py-1 rounded border border-primary/20">{voucher.code}</span>
                      </td>
                      <td className="px-6 py-4 text-gray-300">
                        {voucher.userEmail ? (
                          <div className="flex items-center gap-1.5 text-blue-400"><User size={12}/> {voucher.userEmail}</div>
                        ) : (
                          voucher.customerPhone || 'N/A'
                        )}
                      </td>
                      <td className="px-6 py-4 font-bold text-white">{voucher.value} EGP</td>
                      <td className="px-6 py-4">
                        {voucher.timesUsed > 0 ? (
                          <span className="text-xs font-medium text-gray-500 bg-gray-500/10 px-2.5 py-1 rounded-full border border-gray-500/20">Used</span>
                        ) : voucher.isActive ? (
                          <span className="text-xs font-medium text-green-400 bg-green-400/10 px-2.5 py-1 rounded-full border border-green-400/20">Active</span>
                        ) : (
                          <span className="text-xs font-medium text-red-400 bg-red-400/10 px-2.5 py-1 rounded-full border border-red-400/20">Inactive</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => deletePromo(voucher.id)}
                          className="text-gray-500 hover:text-red-400 transition-colors p-1.5"
                          title="Delete Voucher"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredVouchers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                        No vouchers found. Vouchers are generated automatically when a customer completes 5 orders.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
