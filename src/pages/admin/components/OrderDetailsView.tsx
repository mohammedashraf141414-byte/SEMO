import { useState } from 'react';
import { useOrders, type Order, type OrderStatus } from '../../../context/OrdersContext';
import { useProducts } from '../../../context/ProductsContext';
import { Printer, Eye, X, CheckCircle2, XCircle, Percent, Download } from 'lucide-react';
import ThermalInvoice from '../../../components/ThermalInvoice';

interface OrderDetailsViewProps {
  orderId: string;
  onBack: () => void;
}

export default function OrderDetailsView({ orderId, onBack }: OrderDetailsViewProps) {
  const { getOrderById, updateOrder } = useOrders();
  const { products, updateProduct } = useProducts();
  const order = getOrderById(orderId);

  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [discountModal, setDiscountModal] = useState<{ isOpen: boolean, currentVal: number }>({ isOpen: false, currentVal: 0 });

  if (!order) return null;

  const handleStatusChange = (newStatus: OrderStatus) => {
    updateOrder(orderId, { status: newStatus });
  };

  const approveScreenshot = () => {
    order.items.forEach((item: any) => {
      const productId = item.productId || item.id;
      let product = products.find(p => p.id === productId);
      if (!product) {
        const possibleId = item.id?.split('-').slice(0, 2).join('-');
        product = products.find(p => p.id === possibleId);
      }
      if (!product) {
        product = products.find(p => p.name === item.name);
      }
      if (product) {
        const newStock = Math.max(0, product.stock - item.quantity);
        updateProduct(product.id, { stock: newStock });
      }
    });
    updateOrder(orderId, { status: 'Processing' });
  };

  const rejectScreenshot = () => {
    updateOrder(orderId, { status: 'Cancelled' });
  };

  const applyDiscount = () => {
    updateOrder(orderId, { discountPercentage: discountModal.currentVal });
    setDiscountModal({ isOpen: false, currentVal: 0 });
  };

  const handlePrint = () => {
    setTimeout(() => {
      window.print();
    }, 100);
  };

  return (
    <div className="w-full animate-in fade-in slide-in-from-right-8 duration-300 pb-12">
      <div className="max-w-7xl mx-auto">
        {/* Top Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <button
            onClick={onBack}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white px-5 py-2.5 rounded-full transition-colors font-medium border border-white/10"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
            Back
          </button>

          <div className="flex items-center gap-4">
            {/* Status Dropdown Pill */}
            <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-full px-4 py-2">
              <span className="text-xs text-gray-400">Order status</span>
              <select
                value={order.status}
                onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
                className="bg-transparent text-white text-sm font-bold outline-none cursor-pointer appearance-none pr-4"
              >
                <option value="Pending" className="text-black">Pending</option>
                <option value="Processing" className="text-black">Processing</option>
                <option value="Shipped" className="text-black">Shipped</option>
                <option value="Out for Delivery" className="text-black">Out for Delivery</option>
                <option value="Delivered" className="text-black">Delivered</option>
                <option value="Returned" className="text-black">Returned</option>
                <option value="Cancelled" className="text-black">Cancelled</option>
              </select>
            </div>

            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-full transition-colors font-medium shadow-[0_0_15px_rgba(171,85,247,0.3)]"
            >
              <Printer size={16} />
              Print Invoice
            </button>
          </div>
        </div>

        {/* Title Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Order ID: <span className="uppercase text-primary">{order.id}</span></h1>
          <p className="text-gray-400 text-sm mb-1">Date: {new Date(order.date).toLocaleString()}</p>
          <p className="text-gray-400 text-sm">Payment: {order.paymentMethod}</p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">

            {/* Payment Verification */}
            <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 md:p-8">
              <h3 className="text-sm font-bold text-white mb-6">Payment Verification</h3>
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-white/20 rounded-2xl p-4 bg-black/40 mb-4 group overflow-hidden relative">
                {order.paymentScreenshot ? (
                  <div className="w-full cursor-pointer" onClick={() => setIsLightboxOpen(true)}>
                    <img
                      src={order.paymentScreenshot}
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

              {order.paymentScreenshot && (
                <div className="flex gap-2 mb-4">
                  <button
                    onClick={() => setIsLightboxOpen(true)}
                    className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 py-2.5 rounded-xl font-medium transition-colors text-xs"
                  >
                    <Eye size={14} /> View Full
                  </button>
                  <a
                    href={order.paymentScreenshot}
                    download={`payment_${order.id}.jpg`}
                    className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 py-2.5 rounded-xl font-medium transition-colors text-xs"
                  >
                    <Download size={14} /> Download
                  </a>
                </div>
              )}

              {order.paymentScreenshot && order.status === 'Pending' && (
                <div className="space-y-3">
                  <button
                    onClick={approveScreenshot}
                    className="w-full flex items-center justify-center gap-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/20 py-3 rounded-xl font-bold transition-colors text-xs"
                  >
                    <CheckCircle2 size={16} /> Approve Transfer
                  </button>
                  <button
                    onClick={rejectScreenshot}
                    className="w-full flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 py-3 rounded-xl font-bold transition-colors text-xs"
                  >
                    <XCircle size={16} /> Reject (Fake/Invalid)
                  </button>
                </div>
              )}

              {order.paymentScreenshot && order.status !== 'Pending' && order.status !== 'Cancelled' && (
                <div className="flex items-center gap-2 text-green-400 text-xs font-medium bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3">
                  <CheckCircle2 size={14} /> Transfer Approved
                </div>
              )}

              {order.status === 'Cancelled' && (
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
                  {order.status === 'Pending' ? '20%' :
                   order.status === 'Processing' ? '50%' :
                    order.status === 'Shipped' ? '80%' :
                      order.status === 'Delivered' ? '100%' : '0%'}
                </span>
              </div>
              <div className="relative">
                <div className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-white/5"></div>

                <div className="space-y-6">
                  {['Pending', 'Processing', 'Shipped', 'Delivered'].map((step) => {
                    const isActive =
                      (step === 'Pending' && ['Pending', 'Processing', 'Shipped', 'Delivered'].includes(order.status)) ||
                      (step === 'Processing' && ['Processing', 'Shipped', 'Delivered'].includes(order.status)) ||
                      (step === 'Shipped' && ['Shipped', 'Delivered'].includes(order.status)) ||
                      (step === 'Delivered' && order.status === 'Delivered');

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
                  <span className="font-bold text-white">{order.items.reduce((acc, item) => acc + item.quantity, 0)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400">Subtotal</span>
                  <span className="font-bold text-white">{order.total.toFixed(2)} EGP</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400 flex items-center gap-2">
                    <Percent size={14} /> Discount
                  </span>
                  <div className="flex items-center gap-3">
                    {order.discountPercentage ? (
                      <span className="text-yellow-500 font-bold">-{(order.total * (order.discountPercentage / 100)).toFixed(2)} EGP</span>
                    ) : (
                      <span className="text-gray-600">0 EGP</span>
                    )}
                    <button
                      onClick={() => setDiscountModal({ isOpen: true, currentVal: order.discountPercentage || 0 })}
                      className="text-xs text-primary hover:underline font-medium"
                    >
                      Edit
                    </button>
                  </div>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400">Shipping</span>
                  <span className="font-bold text-white">{order.shippingMethod === 'fast' ? '150.00' : '50.00'} EGP</span>
                </div>
                <div className="mt-4 pt-4 flex justify-between items-center bg-black/40 border border-white/5 rounded-2xl p-4">
                  <span className="font-bold text-white">Total</span>
                  <span className="font-black text-xl text-primary">
                    {(order.total * (1 - (order.discountPercentage || 0) / 100)).toFixed(2)} EGP
                  </span>
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 md:p-8">
              <h3 className="text-sm font-bold text-white mb-6">Items</h3>
              <div className="space-y-4">
                {order.items.map((item, i) => (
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
                    <p className="font-bold text-white capitalize">{order.customerName || 'Guest User'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="text-primary mt-1">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="20" x="5" y="2" rx="2" ry="2" /><path d="M12 18h.01" /></svg>
                  </div>
                  <div>
                    <p className="text-gray-300">{order.customerPhone || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="text-primary mt-1">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400 leading-relaxed break-words">{order.shippingAddress}</p>
                  </div>
                </div>

                {order.orderNotes && (
                  <div className="flex items-start gap-3 pt-4 mt-4 border-t border-white/10">
                    <div className="text-primary mt-1">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /><line x1="16" x2="8" y1="13" y2="13" /><line x1="16" x2="8" y1="17" y2="17" /><line x1="10" x2="8" y1="9" y2="9" /></svg>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Order Notes</p>
                      <p className="text-sm text-gray-300 leading-relaxed">{order.orderNotes}</p>
                    </div>
                  </div>
                )}

                {/* Location Link */}
                {order.locationLink && (
                  <div className="flex items-start gap-3 pt-4 mt-4 border-t border-white/10">
                    <div className="text-primary mt-1">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Location</p>
                      <a
                        href={order.locationLink}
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
              <button onClick={() => setDiscountModal({ isOpen: false, currentVal: 0 })} className="px-4 py-2 rounded-xl text-sm font-medium text-gray-300 hover:bg-white/5 transition-colors">Cancel</button>
              <button onClick={applyDiscount} className="px-6 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-medium transition-colors shadow-lg shadow-primary/25">Apply</button>
            </div>
          </div>
        </div>
      )}

      {/* Screenshot Lightbox */}
      {isLightboxOpen && order.paymentScreenshot && (
        <div
          className="fixed inset-0 bg-black/90 z-[9999] flex flex-col items-center justify-center p-6 animate-in fade-in duration-200"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div className="relative flex flex-col items-center max-w-3xl w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4 self-end">
              <a
                href={order.paymentScreenshot}
                download={`payment_${order.id}.jpg`}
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
              src={order.paymentScreenshot}
              alt="Payment Screenshot"
              className="w-full h-auto max-h-[80vh] object-contain rounded-2xl"
            />
          </div>
        </div>
      )}

      {/* Hidden Invoice Template for Printing */}
      <div className="hidden print:block">
        <ThermalInvoice order={order} />
      </div>
    </div>
  );
}
