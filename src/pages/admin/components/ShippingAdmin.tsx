import { useState } from 'react';
import { useShipping, type Courier, type ShippingZone } from '../../../context/ShippingContext';
import { useOrders } from '../../../context/OrdersContext';
import { useFinance } from '../../../context/FinanceContext';
import { Truck, MapPin, Users, Activity, Plus, Edit, Trash2, CheckCircle2, DollarSign, BarChart3, ArrowRightLeft } from 'lucide-react';

// All Egyptian governorates for the zone creator
const ALL_GOVERNORATES = [
  'Cairo', 'Giza', 'Alexandria', 'Dakahlia', 'Qalyubia', 'Gharbia', 'Sharqia',
  'Port Said', 'Ismailia', 'Suez', 'Red Sea', 'Beni Suef', 'Faiyum', 'Minya',
  'Assiut', 'Sohag', 'Qena', 'Luxor', 'Aswan', 'Beheira', 'Kafr El Sheikh',
  'Menoufia', 'Damietta', 'New Valley', 'Matrouh', 'North Sinai', 'South Sinai'
];

type ShippingTab = 'dashboard' | 'shipments' | 'couriers' | 'zones';

export default function ShippingAdmin() {
  const { couriers, addCourier, updateCourier, deleteCourier, zones, addZone, updateZone } = useShipping();
  const { orders, updateOrder } = useOrders();
  const { addJournalEntry } = useFinance();
  const [activeTab, setActiveTab] = useState<ShippingTab>('dashboard');
  
  // Courier Modal
  const [isCourierModalOpen, setIsCourierModalOpen] = useState(false);
  const [editingCourier, setEditingCourier] = useState<Courier | null>(null);
  const [courierForm, setCourierForm] = useState<Partial<Courier>>({ name: '', phone: '', vehicle: 'Motorcycle', status: 'Active' });

  // Zone Modal
  const [isZoneModalOpen, setIsZoneModalOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<ShippingZone | null>(null);
  const [zoneForm, setZoneForm] = useState<{ name: string; governorates: string[]; standardRate: number; fastRate: number }>({ name: '', governorates: [], standardRate: 50, fastRate: 100 });

  // Settle Modal
  const [settleModal, setSettleModal] = useState<{ isOpen: boolean; courier: Courier | null }>({ isOpen: false, courier: null });

  // Shipment filter
  const [shipmentFilter, setShipmentFilter] = useState<'all' | 'unassigned' | 'in-transit' | 'out'>('all');

  // Computed data
  const activeShipments = orders.filter(o => ['Processing', 'Shipped', 'Out for Delivery'].includes(o.status));
  const deliveredToday = orders.filter(o => o.status === 'Delivered' && new Date(o.date).toDateString() === new Date().toDateString()).length;
  const returnedOrders = orders.filter(o => o.status === 'Returned').length;
  const activeCouriers = couriers.filter(c => c.status === 'Active').length;

  // Courier KPIs
  const getCourierStats = (courierId: string) => {
    const courierOrders = orders.filter(o => o.courierId === courierId);
    const delivered = courierOrders.filter(o => o.status === 'Delivered').length;
    const returned = courierOrders.filter(o => o.status === 'Returned').length;
    const total = delivered + returned;
    const successRate = total > 0 ? Math.round((delivered / total) * 100) : 0;
    const activeNow = courierOrders.filter(o => ['Shipped', 'Out for Delivery'].includes(o.status)).length;
    
    // Custody: sum of COD delivered orders not yet settled
    const custody = courierOrders
      .filter(o => o.status === 'Delivered' && o.paymentMethod === 'cash')
      .reduce((sum, o) => sum + o.total, 0) - (couriers.find(c => c.id === courierId)?.deliveriesCompleted || 0) * 0; // We track custody directly

    return { delivered, returned, total, successRate, activeNow, custody };
  };

  // Get courier custody amount (order total MINUS shipping fee, COD only)
  const getCourierCustody = (courierId: string) => {
    const courierDeliveredCOD = orders.filter(o => o.courierId === courierId && o.status === 'Delivered' && o.paymentMethod === 'cash');
    const totalCollected = courierDeliveredCOD.reduce((sum, o) => sum + (o.total - (o.shippingFee || 0)), 0);
    const alreadySettled = couriers.find(c => c.id === courierId)?.custody || 0;
    return totalCollected - alreadySettled;
  };

  // Filtered shipments
  const filteredShipments = activeShipments.filter(o => {
    if (shipmentFilter === 'unassigned') return !o.courierId;
    if (shipmentFilter === 'in-transit') return o.status === 'Shipped';
    if (shipmentFilter === 'out') return o.status === 'Out for Delivery';
    return true;
  });

  const handleCourierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCourier) {
      updateCourier(editingCourier.id, courierForm);
    } else {
      addCourier(courierForm as Omit<Courier, 'id'>);
    }
    setIsCourierModalOpen(false);
  };

  const handleZoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingZone) {
      updateZone(editingZone.id, { name: zoneForm.name, governorates: zoneForm.governorates, standardRate: zoneForm.standardRate, fastRate: zoneForm.fastRate });
    } else {
      addZone({ name: zoneForm.name, governorates: zoneForm.governorates, standardRate: zoneForm.standardRate, fastRate: zoneForm.fastRate, isActive: true });
    }
    setIsZoneModalOpen(false);
  };

  const assignCourier = (orderId: string, courierId: string) => {
    const trackingNumber = `TRK-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    updateOrder(orderId, { courierId, trackingNumber, status: 'Shipped' });
  };

  const markOutForDelivery = (orderId: string) => {
    updateOrder(orderId, { status: 'Out for Delivery' });
  };

  const handleSettle = () => {
    if (!settleModal.courier) return;
    const custodyAmount = getCourierCustody(settleModal.courier.id);
    if (custodyAmount <= 0) {
      alert('No outstanding custody to settle.');
      setSettleModal({ isOpen: false, courier: null });
      return;
    }

    // Journal entry: Debit Cash, Credit Cash with Courier
    addJournalEntry({
      description: `Cash Settlement - Courier ${settleModal.courier.name}`,
      lines: [
        { accountId: '1000', debit: custodyAmount, credit: 0 },  // Cash (Main Safe)
        { accountId: '1020', debit: 0, credit: custodyAmount }   // Cash with Courier
      ]
    });

    // Update courier custody (track total settled)
    const currentSettled = settleModal.courier.custody || 0;
    updateCourier(settleModal.courier.id, { custody: currentSettled + custodyAmount });

    setSettleModal({ isOpen: false, courier: null });
  };

  const toggleGov = (gov: string) => {
    setZoneForm(prev => ({
      ...prev,
      governorates: prev.governorates.includes(gov)
        ? prev.governorates.filter(g => g !== gov)
        : [...prev.governorates, gov]
    }));
  };

  // Get governorates already assigned to other zones
  const assignedGovs = zones.filter(z => !editingZone || z.id !== editingZone.id).flatMap(z => z.governorates);

  // Total custody across all couriers
  const totalCustody = couriers.reduce((sum, c) => sum + getCourierCustody(c.id), 0);

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Shipping & Delivery</h2>
          <p className="text-sm text-gray-400">Manage couriers, shipments, zones, and cash settlements.</p>
        </div>
        <div className="flex gap-2 bg-[#111] p-1 rounded-xl border border-white/10 overflow-x-auto max-w-full">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: Activity },
            { id: 'shipments', label: 'Shipments', icon: Truck },
            { id: 'couriers', label: 'Couriers', icon: Users },
            { id: 'zones', label: 'Zones & Rates', icon: MapPin },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ShippingTab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id ? 'bg-primary text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <tab.icon size={16} />
              <span className="hidden md:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ─── DASHBOARD TAB ─── */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#111] border border-white/10 p-6 rounded-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Truck size={56} /></div>
              <p className="text-sm text-gray-400 mb-2">Active Shipments</p>
              <h3 className="text-3xl font-bold text-white">{activeShipments.length}</h3>
              <p className="text-xs text-primary mt-2">Processing / In-transit / Out for delivery</p>
            </div>
            <div className="bg-[#111] border border-white/10 p-6 rounded-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><CheckCircle2 size={56} /></div>
              <p className="text-sm text-gray-400 mb-2">Delivered Today</p>
              <h3 className="text-3xl font-bold text-green-400">{deliveredToday}</h3>
              <p className="text-xs text-green-500 mt-2">Successful deliveries</p>
            </div>
            <div className="bg-[#111] border border-white/10 p-6 rounded-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Users size={56} /></div>
              <p className="text-sm text-gray-400 mb-2">Active Couriers</p>
              <h3 className="text-3xl font-bold text-white">{activeCouriers}</h3>
              <p className="text-xs text-gray-500 mt-2">Out of {couriers.length} registered</p>
            </div>
            <div className="bg-[#111] border border-white/10 p-6 rounded-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><DollarSign size={56} /></div>
              <p className="text-sm text-gray-400 mb-2">Total Cash Custody</p>
              <h3 className="text-3xl font-bold text-yellow-400">{totalCustody.toFixed(0)} <span className="text-lg">EGP</span></h3>
              <p className="text-xs text-yellow-500 mt-2">Unsettled cash with couriers</p>
            </div>
          </div>

          {/* Returns KPI */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#111] border border-white/10 p-6 rounded-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center"><ArrowRightLeft size={20} className="text-red-400" /></div>
                <div>
                  <p className="text-sm text-gray-400">Returned Orders</p>
                  <p className="text-2xl font-bold text-red-400">{returnedOrders}</p>
                </div>
              </div>
            </div>
            <div className="bg-[#111] border border-white/10 p-6 rounded-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"><BarChart3 size={20} className="text-primary" /></div>
                <div>
                  <p className="text-sm text-gray-400">Avg Delivery Success Rate</p>
                  <p className="text-2xl font-bold text-primary">
                    {couriers.length > 0 ? Math.round(couriers.reduce((sum, c) => sum + getCourierStats(c.id).successRate, 0) / couriers.length) : 0}%
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── SHIPMENTS TAB ─── */}
      {activeTab === 'shipments' && (
        <div className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-white/10 flex flex-wrap gap-4 items-center justify-between">
            <h3 className="text-lg font-medium">Active Shipments</h3>
            <div className="flex gap-2">
              {[
                { id: 'all', label: 'All' },
                { id: 'unassigned', label: 'Unassigned' },
                { id: 'in-transit', label: 'In Transit' },
                { id: 'out', label: 'Out for Delivery' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setShipmentFilter(f.id as any)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    shipmentFilter === f.id ? 'bg-primary text-white' : 'bg-white/5 text-gray-400 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="bg-black/50 text-gray-400 uppercase text-xs">
                <tr>
                  <th className="px-6 py-4 font-bold">Order ID</th>
                  <th className="px-6 py-4 font-bold">Customer & Location</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                  <th className="px-6 py-4 font-bold">Courier</th>
                  <th className="px-6 py-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredShipments.map(order => {
                  const assignedCourier = couriers.find(c => c.id === order.courierId);
                  return (
                    <tr key={order.id} className="hover:bg-white/[0.02]">
                      <td className="px-6 py-4">
                        <div className="font-mono text-primary text-xs">{order.id}</div>
                        {order.trackingNumber && <div className="font-mono text-[10px] text-gray-500 mt-0.5">{order.trackingNumber}</div>}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-white">{order.customerName || 'Guest'}</div>
                        <div className="text-xs text-gray-500 line-clamp-1">{order.shippingAddress}</div>
                        {order.customerPhone && <div className="text-[10px] text-gray-600 mt-0.5">{order.customerPhone}</div>}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          order.status === 'Processing' ? 'bg-orange-500/10 text-orange-400' :
                          order.status === 'Shipped' ? 'bg-blue-500/10 text-blue-400' :
                          'bg-purple-500/10 text-purple-400'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {assignedCourier ? (
                          <div className="text-white text-xs">{assignedCourier.name}</div>
                        ) : (
                          <span className="text-gray-500 italic text-xs">Unassigned</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <select 
                            className="bg-black/50 border border-white/10 rounded-lg px-2 py-1 text-xs text-white outline-none focus:border-primary"
                            onChange={(e) => { if (e.target.value) assignCourier(order.id, e.target.value); }}
                            value={order.courierId || ""}
                          >
                            <option value="">{order.courierId ? 'Reassign...' : 'Assign...'}</option>
                            {couriers.filter(c => c.status === 'Active').map(c => (
                              <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                          </select>
                          {order.status === 'Shipped' && (
                            <button
                              onClick={() => markOutForDelivery(order.id)}
                              className="px-2 py-1 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 rounded text-xs font-medium transition-colors"
                            >
                              Out for Delivery
                            </button>
                          )}
                          {order.status === 'Out for Delivery' && (
                            <button
                              onClick={() => updateOrder(order.id, { status: 'Delivered' })}
                              className="px-2 py-1 bg-green-500/10 text-green-400 hover:bg-green-500/20 rounded text-xs font-medium transition-colors"
                            >
                              Mark Delivered
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredShipments.length === 0 && (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500">No shipments match the current filter.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── COURIERS TAB ─── */}
      {activeTab === 'couriers' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Couriers & Drivers</h3>
            <button 
              onClick={() => {
                setEditingCourier(null);
                setCourierForm({ name: '', phone: '', vehicle: 'Motorcycle', status: 'Active' });
                setIsCourierModalOpen(true);
              }}
              className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Plus size={16} /> Add Courier
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {couriers.map(courier => {
              const stats = getCourierStats(courier.id);
              const custody = getCourierCustody(courier.id);
              return (
                <div key={courier.id} className="bg-[#111] border border-white/10 rounded-2xl p-5 flex flex-col">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-bold text-white">{courier.name}</h4>
                      <p className="text-xs text-gray-400 font-mono mt-0.5">{courier.id}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                      courier.status === 'Active' ? 'bg-green-500/10 text-green-400' :
                      courier.status === 'On Leave' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-red-500/10 text-red-400'
                    }`}>
                      {courier.status}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="space-y-1.5 text-sm text-gray-300 mb-4">
                    <div className="flex justify-between"><span className="text-gray-500">Phone</span><span>{courier.phone}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Vehicle</span><span>{courier.vehicle}</span></div>
                  </div>

                  {/* KPIs */}
                  <div className="bg-black/30 rounded-xl p-3 mb-3 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Deliveries</span>
                      <span className="text-white font-medium">{stats.delivered}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Returns</span>
                      <span className="text-red-400 font-medium">{stats.returned}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Success Rate</span>
                      <span className={`font-bold ${stats.successRate >= 90 ? 'text-green-400' : stats.successRate >= 70 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {stats.successRate}%
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Active Now</span>
                      <span className="text-blue-400 font-medium">{stats.activeNow} orders</span>
                    </div>
                  </div>

                  {/* Custody */}
                  <div className={`rounded-xl p-3 mb-3 flex items-center justify-between ${custody > 0 ? 'bg-yellow-500/5 border border-yellow-500/20' : 'bg-green-500/5 border border-green-500/20'}`}>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-gray-400">Cash Custody</p>
                      <p className={`text-lg font-bold ${custody > 0 ? 'text-yellow-400' : 'text-green-400'}`}>{custody.toFixed(0)} EGP</p>
                    </div>
                    {custody > 0 && (
                      <button
                        onClick={() => setSettleModal({ isOpen: true, courier })}
                        className="px-3 py-1.5 bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 rounded-lg text-xs font-medium transition-colors"
                      >
                        Settle
                      </button>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
                    <button onClick={() => { setEditingCourier(courier); setCourierForm(courier); setIsCourierModalOpen(true); }} className="p-1.5 text-gray-400 hover:text-white bg-white/5 rounded"><Edit size={14}/></button>
                    <button onClick={() => { if(confirm('Delete this courier?')) deleteCourier(courier.id); }} className="p-1.5 text-red-400 hover:text-red-300 bg-red-500/10 rounded"><Trash2 size={14}/></button>
                  </div>
                </div>
              );
            })}
            {couriers.length === 0 && (
              <div className="col-span-full text-center text-gray-500 py-12">No couriers registered yet. Click "Add Courier" to get started.</div>
            )}
          </div>

          {/* Courier Modal */}
          {isCourierModalOpen && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-[#111] border border-white/10 rounded-2xl p-6 w-full max-w-sm">
                <h3 className="text-lg font-semibold text-white mb-4">{editingCourier ? 'Edit Courier' : 'Add New Courier'}</h3>
                <form onSubmit={handleCourierSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400">Full Name</label>
                    <input required type="text" value={courierForm.name} onChange={e => setCourierForm({...courierForm, name: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-primary outline-none" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400">Phone Number</label>
                    <input required type="text" value={courierForm.phone} onChange={e => setCourierForm({...courierForm, phone: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-primary outline-none" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs text-gray-400">Vehicle</label>
                      <select value={courierForm.vehicle} onChange={e => setCourierForm({...courierForm, vehicle: e.target.value as Courier['vehicle']})} className="w-full bg-black/50 border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-primary outline-none">
                        <option value="Motorcycle">Motorcycle</option>
                        <option value="Car">Car</option>
                        <option value="Van">Van</option>
                        <option value="Truck">Truck</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-gray-400">Status</label>
                      <select value={courierForm.status} onChange={e => setCourierForm({...courierForm, status: e.target.value as Courier['status']})} className="w-full bg-black/50 border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-primary outline-none">
                        <option value="Active">Active</option>
                        <option value="On Leave">On Leave</option>
                        <option value="Terminated">Terminated</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-4">
                    <button type="button" onClick={() => setIsCourierModalOpen(false)} className="flex-1 py-2 text-sm text-gray-400 hover:text-white">Cancel</button>
                    <button type="submit" className="flex-1 py-2 text-sm bg-white text-black font-medium rounded-lg hover:bg-gray-200">Save</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Settle Modal */}
          {settleModal.isOpen && settleModal.courier && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-[#111] border border-yellow-500/30 rounded-2xl p-6 w-full max-w-sm text-center">
                <div className="w-14 h-14 rounded-full bg-yellow-500/10 flex items-center justify-center mx-auto mb-4">
                  <DollarSign size={28} className="text-yellow-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-1">Cash Settlement</h3>
                <p className="text-sm text-gray-400 mb-4">Settle outstanding cash for <span className="text-yellow-400 font-medium">{settleModal.courier.name}</span></p>
                
                <div className="bg-black/30 rounded-xl p-4 mb-6">
                  <p className="text-xs text-gray-400 mb-1">Amount to Collect</p>
                  <p className="text-3xl font-bold text-yellow-400">{getCourierCustody(settleModal.courier.id).toFixed(0)} <span className="text-base">EGP</span></p>
                </div>

                <p className="text-xs text-gray-500 mb-4">
                  This will transfer the cash from "Cash with Courier" to your main "Cash" account and create a journal entry.
                </p>

                <div className="flex gap-2">
                  <button onClick={() => setSettleModal({ isOpen: false, courier: null })} className="flex-1 py-2.5 text-sm text-gray-400 hover:text-white rounded-lg">Cancel</button>
                  <button onClick={handleSettle} className="flex-1 py-2.5 text-sm bg-yellow-500 text-black font-bold rounded-lg hover:bg-yellow-400 transition-colors">Confirm Settlement</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── ZONES TAB ─── */}
      {activeTab === 'zones' && (
        <div className="space-y-6">
          <div className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-white/10 flex flex-wrap gap-4 justify-between items-center">
              <div>
                <h3 className="text-lg font-medium">Shipping Zones & Rates</h3>
                <p className="text-xs text-gray-400 mt-1">These rates are automatically applied at checkout.</p>
              </div>
              <button
                onClick={() => {
                  setEditingZone(null);
                  setZoneForm({ name: '', governorates: [], standardRate: 50, fastRate: 100 });
                  setIsZoneModalOpen(true);
                }}
                className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
              >
                <Plus size={16} /> Add Zone
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-300">
                <thead className="bg-black/50 text-gray-400 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-4 font-bold">Zone Name</th>
                    <th className="px-6 py-4 font-bold">Governorates</th>
                    <th className="px-6 py-4 font-bold text-right">Standard (EGP)</th>
                    <th className="px-6 py-4 font-bold text-right">Fast (EGP)</th>
                    <th className="px-6 py-4 font-bold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {zones.map(zone => (
                    <tr key={zone.id} className="hover:bg-white/[0.02]">
                      <td className="px-6 py-4 font-bold text-white">{zone.name}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {zone.governorates.map(gov => (
                            <span key={gov} className="px-1.5 py-0.5 rounded bg-white/5 text-[10px] text-gray-400">{gov}</span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-primary">{zone.standardRate}</td>
                      <td className="px-6 py-4 text-right font-mono text-primary">{zone.fastRate}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => { setEditingZone(zone); setZoneForm({ name: zone.name, governorates: zone.governorates, standardRate: zone.standardRate, fastRate: zone.fastRate }); setIsZoneModalOpen(true); }}
                          className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors text-xs"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Zone Modal (Add/Edit) */}
          {isZoneModalOpen && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-[#111] border border-white/10 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto custom-scrollbar">
                <h3 className="text-lg font-semibold text-white mb-4">{editingZone ? 'Edit Zone' : 'Add New Zone'}</h3>
                <form onSubmit={handleZoneSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400">Zone Name</label>
                    <input required type="text" value={zoneForm.name} onChange={e => setZoneForm({...zoneForm, name: e.target.value})} placeholder="e.g., Sinai Region" className="w-full bg-black/50 border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-primary outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-gray-400">Select Governorates</label>
                    <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto custom-scrollbar bg-black/30 rounded-lg p-3">
                      {ALL_GOVERNORATES.map(gov => {
                        const isAssigned = assignedGovs.includes(gov);
                        const isSelected = zoneForm.governorates.includes(gov);
                        return (
                          <label
                            key={gov}
                            className={`flex items-center gap-2 px-2 py-1.5 rounded text-xs cursor-pointer transition-colors ${
                              isAssigned ? 'opacity-30 cursor-not-allowed' :
                              isSelected ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:text-white'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              disabled={isAssigned}
                              onChange={() => !isAssigned && toggleGov(gov)}
                              className="accent-primary"
                            />
                            {gov}
                          </label>
                        );
                      })}
                    </div>
                    {zoneForm.governorates.length > 0 && (
                      <p className="text-[10px] text-primary">{zoneForm.governorates.length} governorate(s) selected</p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs text-gray-400">Standard Rate (EGP)</label>
                      <input required type="number" min="0" value={zoneForm.standardRate} onChange={e => setZoneForm({...zoneForm, standardRate: Number(e.target.value)})} className="w-full bg-black/50 border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-primary outline-none" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-gray-400">Fast Rate (EGP)</label>
                      <input required type="number" min="0" value={zoneForm.fastRate} onChange={e => setZoneForm({...zoneForm, fastRate: Number(e.target.value)})} className="w-full bg-black/50 border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-primary outline-none" />
                    </div>
                  </div>
                  <div className="flex gap-2 pt-4">
                    <button type="button" onClick={() => setIsZoneModalOpen(false)} className="flex-1 py-2 text-sm text-gray-400 hover:text-white">Cancel</button>
                    <button type="submit" disabled={zoneForm.governorates.length === 0} className="flex-1 py-2 text-sm bg-white text-black font-medium rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed">{editingZone ? 'Update' : 'Create Zone'}</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
