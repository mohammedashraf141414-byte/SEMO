import { useState, useRef, useEffect } from 'react';
import { useOrders, type Order, type OrderStatus } from '../../../context/OrdersContext';
import { useProducts } from '../../../context/ProductsContext';
import { Printer, Eye, X, Filter, CheckCircle2, XCircle, Search, Percent, ChevronDown, FileSpreadsheet, FileText, Download, Check, Ticket } from 'lucide-react';
import ThermalInvoice from '../../../components/ThermalInvoice';
import * as XLSX from 'xlsx';

export default function OrdersAdmin() {
  const { orders, updateOrder } = useOrders();
  const { updateProduct, products } = useProducts();
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'All'>('All');

  // Search & Advanced Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [quickDate, setQuickDate] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Discount Modal State
  const [discountModal, setDiscountModal] = useState<{ isOpen: boolean, orderId: string, currentVal: number }>({ isOpen: false, orderId: '', currentVal: 0 });

  // Inline Discount State
  const [inlineDiscount, setInlineDiscount] = useState<{ orderId: string, value: number | '' } | null>(null);

  // Export Dropdown State
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  // Close export menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setIsExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter Logic
  const filteredOrders = orders.filter(order => {
    // 1. Search Term
    if (searchTerm &&
      !order.id.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !(order.customerName || '').toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    // 2. Status Filter
    if (filterStatus !== 'All' && order.status !== filterStatus) return false;

    // 3. Advanced Filters
    if (isAdvancedOpen) {
      // Amount
      const finalTotal = order.total * (1 - (order.discountPercentage || 0) / 100);
      if (minAmount && finalTotal < Number(minAmount)) return false;
      if (maxAmount && finalTotal > Number(maxAmount)) return false;

      // Custom Date
      const orderTime = new Date(order.date).getTime();
      if (fromDate && orderTime < new Date(fromDate).getTime()) return false;
      if (toDate && orderTime > new Date(toDate).setHours(23, 59, 59, 999)) return false;

      // Quick Date (only if no custom date is set)
      if (quickDate && !fromDate && !toDate) {
        const now = new Date().getTime();
        const daysMs = 24 * 60 * 60 * 1000;
        if (quickDate === '7 days' && orderTime < now - (7 * daysMs)) return false;
        if (quickDate === '30 days' && orderTime < now - (30 * daysMs)) return false;
        if (quickDate === '3 months' && orderTime < now - (90 * daysMs)) return false;
      }
    }

    return true;
  });

  const handleStatusChange = (id: string, newStatus: OrderStatus) => {
    updateOrder(id, { status: newStatus });
    if (selectedOrder && selectedOrder.id === id) {
      setSelectedOrder({ ...selectedOrder, status: newStatus });
    }
  };

  const handlePrint = (order: Order) => {
    setSelectedOrder(order);
    setTimeout(() => {
      window.print();
      setSelectedOrder(null);
    }, 100);
  };

  const handleExportCSV = () => {
    const headers = ['Order ID', 'Date', 'Customer Name', 'Customer Phone', 'Status', 'Items Count', 'Original Total', 'Discount %', 'Final Amount', 'Shipping Address'];
    const csvRows = [
      headers.join(','),
      ...filteredOrders.map(o => [
        o.id,
        new Date(o.date).toLocaleDateString(),
        `"${o.customerName || 'Guest User'}"`,
        o.customerPhone || '',
        o.status,
        o.items.length,
        o.total.toFixed(2),
        o.discountPercentage || 0,
        (o.total * (1 - (o.discountPercentage || 0) / 100)).toFixed(2),
        `"${o.shippingAddress.replace(/"/g, '""')}"`
      ].join(','))
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `orders_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsExportMenuOpen(false);
  };

  const handleExportXLSX = () => {
    const ws = XLSX.utils.json_to_sheet(filteredOrders.map(o => ({
      'Order ID': o.id,
      'Date': new Date(o.date).toLocaleString(),
      'Customer Name': o.customerName || 'Guest User',
      'Customer Phone': o.customerPhone || '',
      'Status': o.status,
      'Items Count': o.items.length,
      'Original Total (EGP)': o.total,
      'Discount (%)': o.discountPercentage || 0,
      'Final Amount (EGP)': o.total * (1 - (o.discountPercentage || 0) / 100),
      'Shipping Address': o.shippingAddress
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Orders");
    XLSX.writeFile(wb, `orders_export_${new Date().toISOString().split('T')[0]}.xlsx`);
    setIsExportMenuOpen(false);
  };

  const openOrderDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const closeOrderDetails = () => {
    setIsModalOpen(false);
    setSelectedOrder(null);
  };

  const approveScreenshot = (id: string) => {
    // Find the order to deduct stock
    const order = orders.find(o => o.id === id);
    if (order) {
      order.items.forEach((item: any) => {
        // Cart items have productId field; order items may use id as composite key
        const productId = item.productId || item.id;
        // Try exact match first, then try matching the product ID prefix from composite key
        let product = products.find(p => p.id === productId);
        if (!product) {
          // item.id might be "PROD-XXX-size-color", try to find by splitting
          const possibleId = item.id?.split('-').slice(0, 2).join('-');
          product = products.find(p => p.id === possibleId);
        }
        if (!product) {
          // Fallback: match by name
          product = products.find(p => p.name === item.name);
        }
        if (product) {
          const newStock = Math.max(0, product.stock - item.quantity);
          updateProduct(product.id, { stock: newStock });
        }
      });
    }
    updateOrder(id, { status: 'Processing' });
    if (selectedOrder) setSelectedOrder({ ...selectedOrder, status: 'Processing' });
  };

  const rejectScreenshot = (id: string) => {
    updateOrder(id, { status: 'Cancelled' });
    if (selectedOrder) setSelectedOrder({ ...selectedOrder, status: 'Cancelled' });
  };

  const applyDiscount = () => {
    updateOrder(discountModal.orderId, { discountPercentage: discountModal.currentVal });

    // Update local state if details page is open for the same order
    if (selectedOrder && selectedOrder.id === discountModal.orderId) {
      setSelectedOrder({ ...selectedOrder, discountPercentage: discountModal.currentVal });
    }

    setDiscountModal({ isOpen: false, orderId: '', currentVal: 0 });
  };

  return (
    <div className="relative z-10 w-full">
      {!isModalOpen && (
        <div className="space-y-6">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-2">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">Orders</h1>
              <p className="text-sm text-gray-400">Manage and track orders.</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Search Bar */}
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 z-10 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="bg-white/5 backdrop-blur-md border border-white/20 rounded-full py-2 pl-9 pr-4 text-xs text-white focus:outline-none focus:border-primary/50 w-48"
                />
              </div>

              {/* Status Filter */}
              <div className="relative">
                <div className="flex items-center gap-2 bg-white/5 backdrop-blur-md border border-white/20 rounded-full px-4 py-2 hover:border-white/40 transition-colors cursor-pointer group">
                  <Filter size={14} className="text-gray-400 group-hover:text-primary transition-colors" />
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as any)}
                    className="bg-transparent border-none outline-none text-xs text-white font-medium appearance-none pr-4 cursor-pointer"
                  >
                    <option value="All" className="bg-[#111] text-white">All statuses</option>
                    <option value="Pending" className="bg-[#111] text-white">Pending</option>
                    <option value="Processing" className="bg-[#111] text-white">Processing</option>
                    <option value="Shipped" className="bg-[#111] text-white">Shipped</option>
                    <option value="Delivered" className="bg-[#111] text-white">Delivered</option>
                    <option value="Cancelled" className="bg-[#111] text-white">Cancelled</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 group-hover:text-white transition-colors">
                    <ChevronDown size={12} />
                  </div>
                </div>
              </div>

              {/* Advanced Button */}
              <button
                onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-colors ${isAdvancedOpen ? 'bg-primary text-white shadow-[0_0_15px_rgba(171,85,247,0.3)]' : 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/20'
                  }`}
              >
                <Filter size={14} />
                Advanced
              </button>

              {/* Export Dropdown */}
              <div className="relative" ref={exportMenuRef}>
                <button
                  onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                  className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-primary border border-primary/20 px-4 py-2 rounded-full text-xs font-medium transition-colors"
                >
                  <Download size={14} />
                  Export
                  <ChevronDown size={12} className={`transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {isExportMenuOpen && (
                  <div className="absolute right-0 mt-2 w-40 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                    <button
                      onClick={handleExportCSV}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors text-left"
                    >
                      <FileText size={16} className="text-blue-400" />
                      CSV File
                    </button>
                    <button
                      onClick={handleExportXLSX}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors text-left border-t border-white/5"
                    >
                      <FileSpreadsheet size={16} className="text-green-400" />
                      Excel (XLSX)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Advanced Filters Panel */}
          {isAdvancedOpen && (
            <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-3xl p-6 mb-6 animate-in fade-in slide-in-from-top-4 duration-300 shadow-[0_0_20px_rgba(0,0,0,0.3)]">
              <div className="flex flex-col gap-5">

                {/* Top Row: Quick & Dates */}
                <div className="flex flex-wrap items-center gap-5 lg:gap-8">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-300 font-medium">Quick:</span>
                    <div className="flex gap-2">
                      {['7 days', '30 days', '3 months'].map(range => (
                        <button
                          key={range}
                          onClick={() => {
                            setQuickDate(range === quickDate ? '' : range);
                            setFromDate('');
                            setToDate('');
                          }}
                          className={`text-xs px-4 py-2 rounded-full transition-colors font-semibold ${quickDate === range ? 'bg-white text-black shadow-md' : 'bg-white/10 hover:bg-white/20 text-white'
                            }`}
                        >
                          {range}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-300 font-medium">From:</span>
                    <input
                      type="date"
                      value={fromDate}
                      onChange={e => { setFromDate(e.target.value); setQuickDate(''); }}
                      className="bg-white text-black rounded-full px-4 py-2 text-xs font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-shadow cursor-pointer min-w-[130px]"
                    />
                    <span className="text-sm text-gray-300 font-medium">To:</span>
                    <input
                      type="date"
                      value={toDate}
                      onChange={e => { setToDate(e.target.value); setQuickDate(''); }}
                      className="bg-white text-black rounded-full px-4 py-2 text-xs font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-shadow cursor-pointer min-w-[130px]"
                    />
                  </div>
                </div>

                {/* Bottom Row: Amount */}
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-300 font-medium">Amount:</span>
                  <input
                    type="number"
                    placeholder="Min"
                    value={minAmount}
                    onChange={e => setMinAmount(e.target.value)}
                    className="bg-white text-black rounded-full px-4 py-2 text-xs font-medium outline-none focus:ring-2 focus:ring-primary/50 w-24 transition-shadow"
                  />
                  <span className="text-gray-400 font-medium">-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxAmount}
                    onChange={e => setMaxAmount(e.target.value)}
                    className="bg-white text-black rounded-full px-4 py-2 text-xs font-medium outline-none focus:ring-2 focus:ring-primary/50 w-24 transition-shadow"
                  />
                  <span className="text-sm text-gray-300 font-medium">EGP</span>
                </div>
              </div>
            </div>
          )}

          {/* Table Header Summary - ALWAYS VISIBLE */}
          <div className="flex justify-between items-center text-sm mb-4 px-2">
            <span className="text-gray-400 font-medium">Showing {filteredOrders.length} orders</span>
            <span className="text-[#d4a84d] font-bold text-base tracking-wide">
              Total: {filteredOrders.reduce((sum, order) => sum + (order.total * (1 - (order.discountPercentage || 0) / 100)), 0).toFixed(2)} EGP
            </span>
          </div>

          <div className="print:hidden bg-white/[0.02] border border-white/40 backdrop-blur-md rounded-2xl overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="border-b border-white/20 text-[10px] uppercase tracking-widest text-white bg-black/40">
                    <th className="p-4 font-medium">Order ID</th>
                    <th className="p-4 font-medium">Date</th>
                    <th className="p-4 font-medium">Customer</th>
                    <th className="p-4 font-medium">Items</th>
                    <th className="p-4 font-medium">Total</th>
                    <th className="p-4 font-medium">Status</th>
                    <th className="p-4 font-medium text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-12 text-center text-gray-400 text-sm">
                        No orders found.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map(order => {
                      const finalAmount = order.total * (1 - (order.discountPercentage || 0) / 100);

                      return (
                        <tr key={order.id} className="border-b border-white/10 hover:bg-white/[0.05] transition-colors">
                          <td className="p-4">
                            <span className="font-mono text-sm text-white font-medium">{order.id}</span>
                          </td>
                          <td className="p-4 text-sm text-gray-300">
                            {new Date(order.date).toLocaleDateString()}
                          </td>
                          <td className="p-4">
                            <p className="text-sm text-white font-medium capitalize">{order.customerName || 'Guest User'}</p>
                            <p className="text-xs text-gray-400 mt-0.5">{order.customerPhone || 'No phone provided'}</p>
                          </td>
                          <td className="p-4 text-sm text-gray-300">
                            {order.items.length} items
                          </td>
                          <td className="p-4">
                            <div className="flex flex-col">
                              <span className="font-medium text-primary">{finalAmount.toFixed(2)} EGP</span>
                              {order.discountPercentage || order.discountAmount ? (
                                <span className="text-[10px] text-gray-500 line-through">{(order.originalTotal || order.total).toFixed(2)} EGP</span>
                              ) : null}
                              {order.promoCodeApplied && (
                                <span className="text-[10px] text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded w-fit mt-1 border border-green-500/20">{order.promoCodeApplied}</span>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <select
                              value={order.status}
                              onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                              className={`bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-xs outline-none focus:border-primary/50 font-medium ${
                                  order.status === 'Pending' ? 'text-gray-400' :
                                  order.status === 'Processing' ? 'text-yellow-500' :
                                  order.status === 'Shipped' ? 'text-blue-500' :
                                  order.status === 'Delivered' ? 'text-green-500' :
                                  'text-red-500'
                                }`}
                            >
                              <option value="Pending" className="text-white">Pending</option>
                              <option value="Processing" className="text-white">Processing</option>
                              <option value="Shipped" className="text-white">Shipped</option>
                              <option value="Out for Delivery" className="text-white">Out for Delivery</option>
                              <option value="Delivered" className="text-white">Delivered</option>
                              <option value="Returned" className="text-white">Returned</option>
                              <option value="Cancelled" className="text-white">Cancelled</option>
                            </select>
                          </td>
                          <td className="p-4">
                            <div className="relative w-[116px] h-8 overflow-hidden mx-auto">
                              {/* Inline Discount Form */}
                              <div 
                                className={`absolute inset-0 flex items-center justify-center gap-1.5 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                                  inlineDiscount?.orderId === order.id ? 'translate-x-0 opacity-100' : 'translate-x-[120%] opacity-0 pointer-events-none'
                                }`}
                              >
                                <div className="relative flex items-center h-7 w-10 bg-white/5 border border-[#d4a84d]/50 rounded-lg overflow-hidden shrink-0">
                                  <span className="absolute left-1.5 text-[10px] text-gray-400 pointer-events-none">%</span>
                                  <input 
                                    type="number" 
                                    min="0" max="100"
                                    value={inlineDiscount?.orderId === order.id ? inlineDiscount.value : (order.discountPercentage || '')}
                                    onChange={(e) => setInlineDiscount(prev => prev ? { ...prev, value: e.target.value === '' ? '' : Number(e.target.value) } : null)}
                                    className="w-full h-full bg-transparent text-white text-[10px] pl-4 pr-1 outline-none font-medium [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none m-0 [-moz-appearance:textfield]"
                                  />
                                </div>
                                <button 
                                  onClick={() => {
                                    if (inlineDiscount) {
                                      const finalValue = inlineDiscount.value === '' ? 0 : inlineDiscount.value;
                                      updateOrder(order.id, { discountPercentage: finalValue });
                                      if (selectedOrder && selectedOrder.id === order.id) {
                                        setSelectedOrder({ ...selectedOrder, discountPercentage: finalValue });
                                      }
                                      setInlineDiscount(null);
                                    }
                                  }}
                                  className="inline-flex shrink-0 items-center justify-center w-7 h-7 bg-green-500/10 hover:bg-green-500/20 text-green-500 rounded-lg transition-colors"
                                >
                                  <Check size={14} />
                                </button>
                                <button 
                                  onClick={() => setInlineDiscount(null)}
                                  className="inline-flex shrink-0 items-center justify-center w-7 h-7 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors"
                                >
                                  <X size={14} />
                                </button>
                              </div>

                              {/* Action Buttons */}
                              <div 
                                className={`absolute inset-0 flex items-center justify-center gap-1.5 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                                  inlineDiscount?.orderId === order.id ? '-translate-x-[120%] opacity-0 pointer-events-none' : 'translate-x-0 opacity-100'
                                }`}
                              >
                                <button
                                  onClick={() => setInlineDiscount({ orderId: order.id, value: order.discountPercentage || '' })}
                                  className={`inline-flex shrink-0 items-center justify-center w-8 h-8 rounded-lg transition-colors border ${
                                    order.discountPercentage && order.discountPercentage > 0
                                      ? 'bg-green-500 text-white border-green-500  hover:bg-green-600'
                                      : 'bg-white/5  text-white hover:text-primary border-white/10'
                                  }`}
                                  title="Apply Discount %"
                                >
                                  <Percent size={14} />
                                </button>
                                <button
                                  onClick={() => openOrderDetails(order)}
                                  className="inline-flex shrink-0 items-center justify-center w-8 h-8 bg-white/5 hover:bg-primary/20 text-white hover:text-primary rounded-lg transition-colors border border-white/10"
                                  title="View Full Details"
                                >
                                  <Eye size={14} />
                                </button>
                                <button
                                  onClick={() => handlePrint(order)}
                                  className="inline-flex shrink-0 items-center justify-center w-8 h-8 bg-white/5 hover:bg-primary/20 text-white hover:text-primary rounded-lg transition-colors border border-white/10"
                                  title="Print Thermal Invoice"
                                >
                                  <Printer size={14} />
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Discount Prompt Modal */}
      {discountModal.isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm print:hidden">
          <div className="bg-[#1a1a1a] border border-white/20 rounded-2xl w-full max-w-sm p-6 shadow-2xl relative">
            <h3 className="text-lg font-bold text-white mb-4">Apply Discount</h3>
            <p className="text-xs text-gray-400 mb-4">Enter a percentage to deduct from the order total (0-100%).</p>

            <div className="flex items-center gap-2 mb-6">
              <input
                type="number"
                min="0" max="100"
                value={discountModal.currentVal}
                onChange={e => setDiscountModal({ ...discountModal, currentVal: Number(e.target.value) })}
                className="bg-black/50 border border-white/20 rounded-xl px-4 py-3 text-white text-lg w-full outline-none focus:border-primary"
              />
              <span className="text-xl text-gray-400">%</span>
            </div>

            <div className="flex justify-end gap-3">
              <button onClick={() => setDiscountModal({ isOpen: false, orderId: '', currentVal: 0 })} className="px-4 py-2 rounded-xl text-sm font-medium text-gray-300 hover:bg-white/5 transition-colors">Cancel</button>
              <button onClick={applyDiscount} className="px-6 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-medium transition-colors shadow-lg shadow-primary/25">Apply</button>
            </div>
          </div>
        </div>
      )}

      {/* Order Details View */}
      {isModalOpen && selectedOrder && (
        <div className="w-full animate-in fade-in slide-in-from-right-8 duration-300 pb-12">
          <div className="max-w-7xl mx-auto">

            {/* Top Navigation Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <button
                onClick={closeOrderDetails}
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white px-5 py-2.5 rounded-full transition-colors font-medium border border-white/10"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                Back to orders
              </button>

              <div className="flex items-center gap-4">
                {/* Status Dropdown Pill */}
                <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-full px-4 py-2">
                  <span className="text-xs text-gray-400">Order status</span>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value as OrderStatus)}
                    className="bg-transparent text-white text-sm font-bold outline-none cursor-pointer appearance-none pr-4"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Returned">Returned</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <button
                  onClick={() => handlePrint(selectedOrder)}
                  className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-full transition-colors font-medium shadow-[0_0_15px_rgba(171,85,247,0.3)]"
                >
                  <Printer size={16} />
                  Print Invoice
                </button>
              </div>
            </div>

            {/* Title Section */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">Order ID: <span className="uppercase text-primary">{selectedOrder.id}</span></h1>
              <p className="text-gray-400 text-sm mb-1">Date: {new Date(selectedOrder.date).toLocaleString()}</p>
              <p className="text-gray-400 text-sm">Payment: {selectedOrder.paymentMethod}</p>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Left Column */}
              <div className="lg:col-span-2 space-y-6">

                {/* Payment Verification */}
                <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 md:p-8">
                  <h3 className="text-sm font-bold text-white mb-6">Payment Verification</h3>
                  <div className="flex flex-col items-center justify-center border-2 border-dashed border-white/20 rounded-2xl p-4 bg-black/40 mb-4 group overflow-hidden relative">
                    {selectedOrder.paymentScreenshot ? (
                      <div className="w-full cursor-pointer" onClick={() => setIsLightboxOpen(true)}>
                        <img
                          src={selectedOrder.paymentScreenshot}
                          alt="Payment Transfer"
                          className="w-full h-auto object-contain rounded-xl transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="text-center text-gray-500 flex flex-col items-center gap-2 py-8">
                        <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
                        </div>
                        <p className="text-xs">No screenshot attached.</p>
                      </div>
                    )}
                  </div>

                  {selectedOrder.paymentScreenshot && (
                    <div className="flex gap-2 mb-4">
                      <button
                        onClick={() => setIsLightboxOpen(true)}
                        className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 py-2.5 rounded-xl font-medium transition-colors text-xs"
                      >
                        <Eye size={14} /> View Full
                      </button>
                      <a
                        href={selectedOrder.paymentScreenshot}
                        download={`payment_${selectedOrder.id}.jpg`}
                        className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 py-2.5 rounded-xl font-medium transition-colors text-xs"
                      >
                        <Download size={14} /> Download
                      </a>
                    </div>
                  )}

                  {selectedOrder.paymentScreenshot && selectedOrder.status === 'Pending' && (
                    <div className="space-y-3">
                      <button
                        onClick={() => approveScreenshot(selectedOrder.id)}
                        className="w-full flex items-center justify-center gap-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/20 py-3 rounded-xl font-bold transition-colors text-xs"
                      >
                        <CheckCircle2 size={16} /> Approve Transfer
                      </button>
                      <button
                        onClick={() => rejectScreenshot(selectedOrder.id)}
                        className="w-full flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 py-3 rounded-xl font-bold transition-colors text-xs"
                      >
                        <XCircle size={16} /> Reject (Fake/Invalid)
                      </button>
                    </div>
                  )}

                  {selectedOrder.paymentScreenshot && selectedOrder.status !== 'Pending' && selectedOrder.status !== 'Cancelled' && (
                    <div className="flex items-center gap-2 text-green-400 text-xs font-medium bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3">
                      <CheckCircle2 size={14} /> Transfer Approved
                    </div>
                  )}

                  {selectedOrder.status === 'Cancelled' && (
                    <div className="flex items-center gap-2 text-red-400 text-xs font-medium bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                      <XCircle size={14} /> Transfer Rejected
                    </div>
                  )}
                </div>

                {/* Order Progress */}
                <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 md:p-8">
                  <div className="flex justify-between items-center mb-8">
                    <h3 className="text-sm font-bold text-white">Order Progress</h3>
                    <span className="text-sm font-bold text-primary">
                      {selectedOrder.status === 'Pending' ? '20%' :
                       selectedOrder.status === 'Processing' ? '50%' :
                        selectedOrder.status === 'Shipped' ? '80%' :
                          selectedOrder.status === 'Delivered' ? '100%' : '0%'}
                    </span>
                  </div>
                  <div className="relative">
                    {/* Vertical line connecting steps */}
                    <div className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-white/5"></div>

                    <div className="space-y-6">
                      {['Pending', 'Processing', 'Shipped', 'Delivered'].map((step) => {
                        const isActive =
                          (step === 'Pending' && ['Pending', 'Processing', 'Shipped', 'Delivered'].includes(selectedOrder.status)) ||
                          (step === 'Processing' && ['Processing', 'Shipped', 'Delivered'].includes(selectedOrder.status)) ||
                          (step === 'Shipped' && ['Shipped', 'Delivered'].includes(selectedOrder.status)) ||
                          (step === 'Delivered' && selectedOrder.status === 'Delivered');

                        return (
                          <div key={step} className="flex items-center gap-4 relative z-10">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${isActive ? 'bg-primary/20 border-primary text-primary' : 'bg-[#111] border-white/10 text-gray-600'}`}>
                              <CheckCircle2 size={16} />
                            </div>
                            <div>
                              <p className={`font-bold ${isActive ? 'text-white' : 'text-gray-500'}`}>{step}</p>
                              {isActive && <p className="text-xs text-gray-400">Current status</p>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Total Details */}
                <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 md:p-8">
                  <h3 className="text-sm font-bold text-white mb-6">Total</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Items</span>
                      <span className="font-bold text-white">{selectedOrder.items.reduce((acc, item) => acc + item.quantity, 0)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Subtotal</span>
                      <span className="font-bold text-white">
                        {(selectedOrder.originalTotal ? selectedOrder.originalTotal - (selectedOrder.shippingMethod === 'fast' ? 150 : 50) : selectedOrder.total - (selectedOrder.shippingMethod === 'fast' ? 150 : 50)).toFixed(2)} EGP
                      </span>
                    </div>
                    
                    {selectedOrder.promoCodeApplied && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-400 flex items-center gap-2">
                          <Ticket size={14} className="text-green-400" /> Promo ({selectedOrder.promoCodeApplied})
                        </span>
                        <span className="text-green-400 font-bold">-{selectedOrder.discountAmount?.toFixed(2)} EGP</span>
                      </div>
                    )}

                    <div className="flex justify-between items-center text-sm border-t border-white/5 pt-2">
                      <span className="text-gray-400 flex items-center gap-2">
                        <Percent size={14} /> Admin Discount
                      </span>
                      <div className="flex items-center gap-3">
                        {selectedOrder.discountPercentage ? (
                          <span className="text-yellow-500 font-bold">-{(selectedOrder.total * (selectedOrder.discountPercentage / 100)).toFixed(2)} EGP</span>
                        ) : (
                          <span className="text-gray-600">0 EGP</span>
                        )}
                        <button
                          onClick={() => setDiscountModal({ isOpen: true, orderId: selectedOrder.id, currentVal: selectedOrder.discountPercentage || 0 })}
                          className="text-xs text-primary hover:underline font-medium"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Shipping</span>
                      <span className="font-bold text-white">{selectedOrder.shippingMethod === 'fast' ? '150.00' : '50.00'} EGP</span>
                    </div>
                    <div className="mt-4 pt-4 flex justify-between items-center bg-black/40 border border-white/5 rounded-2xl p-4">
                      <span className="font-bold text-white">Total</span>
                      <span className="font-black text-xl text-primary">
                        {(selectedOrder.total * (1 - (selectedOrder.discountPercentage || 0) / 100)).toFixed(2)} EGP
                      </span>
                    </div>
                  </div>
                </div>

                {/* Items */}
                <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 md:p-8">
                  <h3 className="text-sm font-bold text-white mb-6">Items</h3>
                  <div className="space-y-4">
                    {selectedOrder.items.map((item, i) => (
                      <div key={i} className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white/10 rounded-xl p-2 flex items-center justify-center">
                            <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                          </div>
                          <div>
                            <h4 className="font-bold text-white">{item.name}</h4>
                            <p className="text-xs text-gray-400">{item.size || 'Standard'} • {item.color || 'Default'}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-400 mb-1">x{item.quantity}</p>
                          <p className="font-bold text-white">{item.price.toFixed(2)} EGP</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Right Column */}
              <div className="space-y-6">

                {/* Customer */}
                <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 md:p-8">
                  <h3 className="text-sm font-bold text-white mb-6">Customer</h3>
                  <div className="space-y-5">
                    <div className="flex items-start gap-3">
                      <div className="text-primary mt-1">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                      </div>
                      <div>
                        <p className="font-bold text-white capitalize">{selectedOrder.customerName || 'Guest User'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="text-primary mt-1">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="20" x="5" y="2" rx="2" ry="2" /><path d="M12 18h.01" /></svg>
                      </div>
                      <div>
                        <p className="text-gray-300">{selectedOrder.customerPhone || 'N/A'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="text-primary mt-1">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400 leading-relaxed break-words">{selectedOrder.shippingAddress}</p>
                      </div>
                    </div>

                    {selectedOrder.orderNotes && (
                      <div className="flex items-start gap-3 pt-4 mt-4 border-t border-white/10">
                        <div className="text-primary mt-1">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /><line x1="16" x2="8" y1="13" y2="13" /><line x1="16" x2="8" y1="17" y2="17" /><line x1="10" x2="8" y1="9" y2="9" /></svg>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Order Notes</p>
                          <p className="text-sm text-gray-300 leading-relaxed">{selectedOrder.orderNotes}</p>
                        </div>
                      </div>
                    )}

                    {/* Location Link */}
                    {selectedOrder.locationLink && (
                      <div className="flex items-start gap-3 pt-4 mt-4 border-t border-white/10">
                        <div className="text-primary mt-1">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Location</p>
                          <a
                            href={selectedOrder.locationLink}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm text-primary hover:text-primary/80 underline underline-offset-2 transition-colors break-all"
                          >
                            Open in Google Maps →
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}

      {/* Screenshot Lightbox */}
      {isLightboxOpen && selectedOrder?.paymentScreenshot && (
        <div
          className="fixed inset-0 bg-black/90 z-[9999] flex flex-col items-center justify-center p-6 animate-in fade-in duration-200"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div className="relative flex flex-col items-center max-w-3xl w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4 self-end">
              <a
                href={selectedOrder.paymentScreenshot}
                download={`payment_${selectedOrder.id}.jpg`}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-full text-xs font-medium transition-colors border border-white/20"
              >
                <Download size={14} /> Download
              </a>
              <button
                onClick={() => setIsLightboxOpen(false)}
                className="flex items-center justify-center w-8 h-8 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors border border-white/20"
              >
                <X size={16} />
              </button>
            </div>
            <img
              src={selectedOrder.paymentScreenshot}
              alt="Payment Screenshot"
              className="w-full h-auto max-h-[80vh] object-contain rounded-2xl"
            />
          </div>
        </div>
      )}

      {/* Hidden Invoice Template for Printing */}
      <div className="hidden print:block">
        <ThermalInvoice order={selectedOrder} />
      </div>
    </div>
  );
}
