import { DollarSign, Package, ShoppingBag } from 'lucide-react';
import { useOrders } from '../../../context/OrdersContext';
import { useProducts } from '../../../context/ProductsContext';

export default function Overview() {
  const { orders } = useOrders();
  const { products } = useProducts();

  const totalRevenue = orders.filter(o => o.status !== 'Cancelled' && o.status !== 'Pending').reduce((sum, order) => sum + order.total, 0);
  const activeOrders = orders.filter(o => o.status === 'Processing' || o.status === 'Shipped').length;

  const STATS = [
    { label: 'Total Revenue', value: `${totalRevenue.toFixed(2)} EGP`, icon: DollarSign, color: 'text-green-400' },
    { label: 'Total Orders', value: orders.length, icon: ShoppingBag, color: 'text-blue-400' },
    { label: 'Active Orders', value: activeOrders, icon: Package, color: 'text-orange-400' },
    { label: 'Total Products', value: products.length, icon: Package, color: 'text-primary' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold text-white">Dashboard Overview</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {STATS.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="bg-white/[0.02] border border-white/40 p-6 rounded-2xl backdrop-blur-[2px] transition-all duration-300 hover:backdrop-blur-md hover:-translate-y-2 cursor-pointer relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-[40px] group-hover:bg-primary/10 transition-colors pointer-events-none"></div>
              <div className="flex items-start justify-between relative z-10">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">{stat.label}</p>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                </div>
                <div className={`p-3 bg-white/5 rounded-xl  transition-all duration-300 group-hover:scale-110 ${stat.color}`}>
                  <Icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8">
        <div className="bg-white/[0.02] border border-white/40 p-6 rounded-2xl backdrop-blur-[2px]">
           <h3 className="text-sm font-medium text-white mb-4">Recent Orders</h3>
           <div className="space-y-4">
             {orders.length === 0 && <p className="text-sm text-gray-500">No recent orders.</p>}
             {orders.slice(0, 5).map(order => (
               <div key={order.id} className="flex items-center justify-between pb-4 border-b border-white/5 last:border-0 last:pb-0">
                 <div>
                   <p className="text-sm text-gray-200 font-medium">{order.id}</p>
                   <p className="text-[10px] text-gray-500">{new Date(order.date).toLocaleDateString()}</p>
                 </div>
                 <div className="text-right">
                   <p className="text-sm text-primary font-bold">{order.total.toFixed(2)} EGP</p>
                   <p className="text-[10px] text-gray-500">{order.status}</p>
                 </div>
               </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
}
