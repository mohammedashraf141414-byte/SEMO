import { useState, useMemo } from 'react';
import { useOrders, type Order } from '../../../context/OrdersContext';
import { Search, Eye, ArrowLeft, Phone, MapPin, Calendar, ShoppingBag, DollarSign, User as UserIcon, ChevronRight } from 'lucide-react';
import OrderDetailsView from './OrderDetailsView';

interface Customer {
  id: string; // Using phone number as unique ID
  name: string;
  phone: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
  orders: Order[];
  mainAddress: string;
}

export default function UsersAdmin() {
  const { orders } = useOrders();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  // Group orders by phone number to create unique customers
  const customers = useMemo(() => {
    const customerMap = new Map<string, Customer>();

    orders.forEach(order => {
      // Use phone as the unique identifier. If missing, use a fallback (though it shouldn't happen often)
      const phone = order.customerPhone || 'Unknown Phone';
      const name = order.customerName || 'Unknown Customer';
      
      const finalAmount = order.total * (1 - (order.discountPercentage || 0) / 100);

      if (!customerMap.has(phone)) {
        customerMap.set(phone, {
          id: phone,
          name: name,
          phone: phone,
          totalOrders: 1,
          totalSpent: finalAmount,
          lastOrderDate: order.date,
          orders: [order],
          mainAddress: order.shippingAddress,
        });
      } else {
        const existing = customerMap.get(phone)!;
        
        // Update last order date if this order is more recent
        const isMoreRecent = new Date(order.date) > new Date(existing.lastOrderDate);
        
        customerMap.set(phone, {
          ...existing,
          totalOrders: existing.totalOrders + 1,
          totalSpent: existing.totalSpent + finalAmount,
          lastOrderDate: isMoreRecent ? order.date : existing.lastOrderDate,
          orders: [...existing.orders, order],
          // Keep the address of the most recent order as the main address
          mainAddress: isMoreRecent ? order.shippingAddress : existing.mainAddress,
          // Update name if we have a better one
          name: isMoreRecent ? name : existing.name,
        });
      }
    });

    return Array.from(customerMap.values()).sort((a, b) => 
      new Date(b.lastOrderDate).getTime() - new Date(a.lastOrderDate).getTime()
    );
  }, [orders]);

  const filteredCustomers = customers.filter(customer => 
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered': return 'text-green-400 bg-green-400/10 border-green-400/20';
      case 'Processing': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      case 'Shipped': return 'text-purple-400 bg-purple-400/10 border-purple-400/20';
      case 'Cancelled': return 'text-red-400 bg-red-400/10 border-red-400/20';
      default: return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
    }
  };

  if (selectedOrderId) {
    return <OrderDetailsView orderId={selectedOrderId} onBack={() => setSelectedOrderId(null)} />;
  }

  if (selectedCustomer) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <button 
          onClick={() => setSelectedCustomer(null)}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm font-medium"
        >
          <ArrowLeft size={16} />
          Back to Users
        </button>

        {/* Customer Header Info */}
        <div className="bg-[#111] border border-white/10 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-8 items-start md:items-center justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none"></div>
          
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center border border-primary/30 shrink-0 shadow-[0_0_20px_rgba(171,85,247,0.2)]">
              <UserIcon size={32} className="text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">{selectedCustomer.name}</h2>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 text-sm text-gray-400">
                <span className="flex items-center gap-2"><Phone size={14} className="text-primary" /> {selectedCustomer.phone}</span>
                <span className="flex items-center gap-2"><MapPin size={14} className="text-primary" /> {selectedCustomer.mainAddress}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#111] border border-white/10 rounded-2xl p-6 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/10 rounded-lg"><ShoppingBag size={18} className="text-primary" /></div>
              <p className="text-sm font-medium text-gray-400">Total Orders</p>
            </div>
            <p className="text-3xl font-bold text-white mt-2">{selectedCustomer.totalOrders}</p>
          </div>
          
          <div className="bg-[#111] border border-white/10 rounded-2xl p-6 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-green-500/10 rounded-lg"><DollarSign size={18} className="text-green-400" /></div>
              <p className="text-sm font-medium text-gray-400">Total Spent</p>
            </div>
            <p className="text-3xl font-bold text-white mt-2">EGP {selectedCustomer.totalSpent.toLocaleString()}</p>
          </div>

          <div className="bg-[#111] border border-white/10 rounded-2xl p-6 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-500/10 rounded-lg"><DollarSign size={18} className="text-blue-400" /></div>
              <p className="text-sm font-medium text-gray-400">Average Order Value</p>
            </div>
            <p className="text-3xl font-bold text-white mt-2">
              EGP {Math.round(selectedCustomer.totalSpent / selectedCustomer.totalOrders).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Customer Orders Table */}
        <div className="bg-[#111] border border-white/10 rounded-3xl overflow-hidden">
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Calendar size={18} className="text-primary" />
              Order History
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="p-4 text-xs font-medium text-gray-400 uppercase tracking-wider">Order ID</th>
                  <th className="p-4 text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="p-4 text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="p-4 text-xs font-medium text-gray-400 uppercase tracking-wider">Items</th>
                  <th className="p-4 text-xs font-medium text-gray-400 uppercase tracking-wider">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {selectedCustomer.orders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(order => {
                  const finalAmount = order.total * (1 - (order.discountPercentage || 0) / 100);
                  
                  return (
                    <tr 
                      key={order.id} 
                      className="hover:bg-white/5 transition-colors cursor-pointer group"
                      onClick={() => setSelectedOrderId(order.id)}
                    >
                      <td className="p-4 text-sm font-medium text-white group-hover:text-primary transition-colors">{order.id}</td>
                      <td className="p-4 text-sm text-gray-400">{new Date(order.date).toLocaleDateString()}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-gray-400">{order.items.reduce((sum, item) => sum + item.quantity, 0)} items</td>
                      <td className="p-4 text-sm font-medium text-primary flex items-center justify-between">
                        <span>EGP {finalAmount.toLocaleString()}</span>
                        <ChevronRight size={16} className="text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Customers</h2>
          <p className="text-sm text-gray-400">Manage and view customer information</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search customers..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#111] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Main Customers Table */}
      <div className="bg-[#111] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-white/10 bg-[#0a0a0a]">
                <th className="p-5 text-xs font-medium text-gray-400 uppercase tracking-widest w-[30%]">Customer Info</th>
                <th className="p-5 text-xs font-medium text-gray-400 uppercase tracking-widest text-center">Orders</th>
                <th className="p-5 text-xs font-medium text-gray-400 uppercase tracking-widest">Total Spent</th>
                <th className="p-5 text-xs font-medium text-gray-400 uppercase tracking-widest">Last Order</th>
                <th className="p-5 text-xs font-medium text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map(customer => (
                  <tr key={customer.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold shadow-[0_0_10px_rgba(171,85,247,0.1)]">
                          {customer.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white group-hover:text-primary transition-colors">{customer.name}</p>
                          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><Phone size={10} /> {customer.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-5 text-center">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/5 text-sm font-medium text-white border border-white/10">
                        {customer.totalOrders}
                      </span>
                    </td>
                    <td className="p-5 text-sm font-medium text-primary">
                      EGP {customer.totalSpent.toLocaleString()}
                    </td>
                    <td className="p-5 text-sm text-gray-400">
                      {new Date(customer.lastOrderDate).toLocaleDateString()}
                    </td>
                    <td className="p-5 text-right">
                      <button 
                        onClick={() => setSelectedCustomer(customer)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-medium text-white transition-all hover:scale-105 active:scale-95"
                      >
                        <Eye size={14} />
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <UserIcon size={48} className="text-gray-600 mb-4 opacity-50" />
                      <p className="text-lg font-medium text-gray-400 mb-1">No customers found</p>
                      <p className="text-sm">Try adjusting your search criteria</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Info / Footer */}
        <div className="p-4 border-t border-white/10 bg-[#0a0a0a] flex items-center justify-between text-xs text-gray-500">
          <p>Showing <span className="text-white font-medium">{filteredCustomers.length}</span> customers</p>
        </div>
      </div>
    </div>
  );
}
