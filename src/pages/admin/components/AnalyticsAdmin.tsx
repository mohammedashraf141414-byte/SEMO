import { useState, useMemo } from 'react';
import { useOrders } from '../../../context/OrdersContext';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  TrendingUp, TrendingDown, DollarSign, ShoppingBag, Package,
  ArrowUpRight, BarChart3, LineChart as LineChartIcon, AreaChart as AreaChartIcon
} from 'lucide-react';

type TimeRange = '7d' | '30d' | '90d' | 'all';

export default function AnalyticsAdmin() {
  const { orders } = useOrders();
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [revenueChartType, setRevenueChartType] = useState<'area' | 'line' | 'bar'>('area');
  const [ordersChartType, setOrdersChartType] = useState<'bar' | 'line' | 'area'>('bar');

  // Filter orders by time range
  const filteredOrders = useMemo(() => {
    if (timeRange === 'all') return orders;
    const now = Date.now();
    const daysMs = 24 * 60 * 60 * 1000;
    const rangeMap: Record<string, number> = { '7d': 7, '30d': 30, '90d': 90 };
    const days = rangeMap[timeRange];
    return orders.filter(o => new Date(o.date).getTime() > now - days * daysMs);
  }, [orders, timeRange]);

  // KPI calculations - only count approved orders (not Cancelled or Pending)
  const approvedOrders = filteredOrders.filter(o => o.status !== 'Cancelled' && o.status !== 'Pending');
  const totalRevenue = approvedOrders.reduce((sum, o) => sum + o.total * (1 - (o.discountPercentage || 0) / 100), 0);
  const totalOrders = filteredOrders.length;
  const avgOrderValue = approvedOrders.length > 0 ? totalRevenue / approvedOrders.length : 0;
  const deliveredOrders = filteredOrders.filter(o => o.status === 'Delivered').length;
  const conversionRate = totalOrders > 0 ? (deliveredOrders / totalOrders * 100) : 0;

  // Helper: generate array of dates for the range
  const dateRange = useMemo(() => {
    const rangeMap: Record<string, number> = { '7d': 7, '30d': 30, '90d': 90 };
    const days = timeRange === 'all' ? 30 : rangeMap[timeRange];
    const dates: string[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    }
    return dates;
  }, [timeRange]);

  // Revenue over time (grouped by day, with zero-fill) - only approved orders
  const revenueData = useMemo(() => {
    const grouped: Record<string, number> = {};
    filteredOrders.filter(o => o.status !== 'Cancelled' && o.status !== 'Pending').forEach(o => {
      const day = new Date(o.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const revenue = o.total * (1 - (o.discountPercentage || 0) / 100);
      grouped[day] = (grouped[day] || 0) + revenue;
    });
    return dateRange.map(date => ({ date, revenue: Math.round(grouped[date] || 0) })).slice(-14);
  }, [filteredOrders, dateRange]);

  // Orders by status
  const statusData = useMemo(() => {
    const counts: Record<string, number> = { Pending: 0, Processing: 0, Shipped: 0, Delivered: 0, Cancelled: 0 };
    filteredOrders.forEach(o => { counts[o.status] = (counts[o.status] || 0) + 1; });
    return Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value }));
  }, [filteredOrders]);

  const STATUS_COLORS: Record<string, string> = {
    Pending: '#9ca3af',
    Processing: '#eab308',
    Shipped: '#3b82f6',
    Delivered: '#22c55e',
    Cancelled: '#ef4444'
  };

  // Payment methods breakdown
  const paymentData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredOrders.forEach(o => {
      const method = o.paymentMethod || 'Unknown';
      counts[method] = (counts[method] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }));
  }, [filteredOrders]);

  const PAYMENT_COLORS = ['#ab55f7', '#3b82f6', '#22c55e', '#eab308'];

  // Top selling products
  const topProducts = useMemo(() => {
    const productSales: Record<string, { name: string; qty: number; revenue: number }> = {};
    filteredOrders.forEach(o => {
      o.items.forEach(item => {
        if (!productSales[item.id]) {
          productSales[item.id] = { name: item.name, qty: 0, revenue: 0 };
        }
        productSales[item.id].qty += item.quantity;
        productSales[item.id].revenue += item.price * item.quantity;
      });
    });
    return Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [filteredOrders]);

  // Daily orders count (with zero-fill)
  const dailyOrdersData = useMemo(() => {
    const grouped: Record<string, number> = {};
    filteredOrders.forEach(o => {
      const day = new Date(o.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      grouped[day] = (grouped[day] || 0) + 1;
    });
    return dateRange.map(date => ({ date, orders: grouped[date] || 0 })).slice(-14);
  }, [filteredOrders, dateRange]);

  const KPIs = [
    { label: 'Total Revenue', value: `${totalRevenue.toFixed(0)} EGP`, icon: DollarSign, color: 'text-green-400', bgColor: 'bg-green-500/10', borderColor: 'border-green-500/20', trend: '+12.5%', trendUp: true },
    { label: 'Total Orders', value: totalOrders, icon: ShoppingBag, color: 'text-blue-400', bgColor: 'bg-blue-500/10', borderColor: 'border-blue-500/20', trend: '+8.2%', trendUp: true },
    { label: 'Avg. Order Value', value: `${avgOrderValue.toFixed(0)} EGP`, icon: TrendingUp, color: 'text-primary', bgColor: 'bg-primary/10', borderColor: 'border-primary/20', trend: '+3.1%', trendUp: true },
    { label: 'Completion Rate', value: `${conversionRate.toFixed(1)}%`, icon: Package, color: 'text-orange-400', bgColor: 'bg-orange-500/10', borderColor: 'border-orange-500/20', trend: totalOrders > 0 ? `${deliveredOrders}/${totalOrders}` : 'N/A', trendUp: conversionRate > 50 },
  ];

  // Custom Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1a1a1a] border border-white/20 rounded-xl px-4 py-3 shadow-2xl">
          <p className="text-xs text-gray-400 mb-1">{label}</p>
          {payload.map((entry: any, i: number) => (
            <p key={i} className="text-sm font-bold" style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' && entry.name === 'revenue' ? `${entry.value} EGP` : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Analytics</h1>
          <p className="text-sm text-gray-400">Track your store performance and insights.</p>
        </div>

        {/* Time Range Selector */}
        <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
          {([
            { id: '7d', label: '7 Days' },
            { id: '30d', label: '30 Days' },
            { id: '90d', label: '90 Days' },
            { id: 'all', label: 'All Time' },
          ] as { id: TimeRange; label: string }[]).map(range => (
            <button
              key={range.id}
              onClick={() => setTimeRange(range.id)}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
                timeRange === range.id
                  ? 'bg-primary text-white shadow-lg shadow-primary/25'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIs.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div key={i} className="bg-white/[0.02] border border-white/10 rounded-2xl p-5 relative overflow-hidden group hover:-translate-y-1 hover:scale-105 cursor-pointer hover:backdrop-blur-md transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-[30px] group-hover:bg-primary/10 transition-colors pointer-events-none"></div>
              <div className="flex items-start justify-between mb-3 relative z-10 ">
                <div className={`p-2.5 rounded-xl ${kpi.bgColor} border ${kpi.borderColor}`}>
                  <Icon size={18} className={kpi.color} />
                </div>
                <div className={`flex items-center gap-1 text-[11px] font-medium ${kpi.trendUp ? 'text-green-400' : 'text-red-400'}`}>
                  {kpi.trendUp ? <ArrowUpRight size={12} /> : <TrendingDown size={12} />}
                  {kpi.trend}
                </div>
              </div>
              <p className="text-2xl font-bold text-white mb-1">{kpi.value}</p>
              <p className="text-[11px] text-gray-500 uppercase tracking-wider">{kpi.label}</p>
            </div>
          );
        })}
      </div>

      {/* Revenue Chart + Orders by Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Trend */}
        <div className="lg:col-span-2 bg-white/[0.02] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold text-white">Revenue Trend</h3>
              <p className="text-[11px] text-gray-500 mt-1">Daily revenue overview</p>
            </div>
            <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-lg p-0.5">
              {[
                { id: 'area' as const, icon: AreaChartIcon, label: 'Area' },
                { id: 'line' as const, icon: LineChartIcon, label: 'Line' },
                { id: 'bar' as const, icon: BarChart3, label: 'Bar' },
              ].map(ct => (
                <button
                  key={ct.id}
                  onClick={() => setRevenueChartType(ct.id)}
                  title={ct.label}
                  className={`p-1.5 rounded-md transition-all ${revenueChartType === ct.id ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'text-gray-500 hover:text-white'}`}
                >
                  <ct.icon size={14} />
                </button>
              ))}
            </div>
          </div>
          {revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              {revenueChartType === 'area' ? (
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ab55f7" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ab55f7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="revenue" stroke="#ab55f7" strokeWidth={2.5} fill="url(#revenueGradient)" dot={{ fill: '#ab55f7', r: 3, strokeWidth: 0 }} activeDot={{ r: 5, fill: '#ab55f7', stroke: '#fff', strokeWidth: 2 }} />
                </AreaChart>
              ) : revenueChartType === 'line' ? (
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="revenue" stroke="#ab55f7" strokeWidth={2.5} dot={{ fill: '#ab55f7', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: '#ab55f7', stroke: '#fff', strokeWidth: 2 }} />
                </LineChart>
              ) : (
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="revenue" fill="#ab55f7" radius={[6, 6, 0, 0]} barSize={28} />
                </BarChart>
              )}
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500 text-sm">No revenue data for this period.</div>
          )}
        </div>

        {/* Orders by Status - Pie Chart */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-white mb-2">Orders by Status</h3>
          <p className="text-[11px] text-gray-500 mb-4">Distribution of order statuses</p>
          {statusData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] || '#6b7280'} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-[#1a1a1a] border border-white/20 rounded-xl px-3 py-2 shadow-2xl">
                            <p className="text-xs font-bold text-white">{payload[0].name}: {payload[0].value}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {statusData.map((entry, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[entry.name] }}></div>
                      <span className="text-gray-400">{entry.name}</span>
                    </div>
                    <span className="text-white font-medium">{entry.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500 text-sm">No orders in this period.</div>
          )}
        </div>
      </div>

      {/* Daily Orders + Payment Methods */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Orders */}
        <div className="lg:col-span-2 bg-white/[0.02] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold text-white">Daily Orders</h3>
              <p className="text-[11px] text-gray-500 mt-1">Number of orders per day</p>
            </div>
            <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-lg p-0.5">
              {[
                { id: 'bar' as const, icon: BarChart3, label: 'Bar' },
                { id: 'line' as const, icon: LineChartIcon, label: 'Line' },
                { id: 'area' as const, icon: AreaChartIcon, label: 'Area' },
              ].map(ct => (
                <button
                  key={ct.id}
                  onClick={() => setOrdersChartType(ct.id)}
                  title={ct.label}
                  className={`p-1.5 rounded-md transition-all ${ordersChartType === ct.id ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'text-gray-500 hover:text-white'}`}
                >
                  <ct.icon size={14} />
                </button>
              ))}
            </div>
          </div>
          {dailyOrdersData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              {ordersChartType === 'bar' ? (
                <BarChart data={dailyOrdersData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="orders" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={28} />
                </BarChart>
              ) : ordersChartType === 'line' ? (
                <LineChart data={dailyOrdersData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={2.5} dot={{ fill: '#3b82f6', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }} />
                </LineChart>
              ) : (
                <AreaChart data={dailyOrdersData}>
                  <defs>
                    <linearGradient id="ordersGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={2.5} fill="url(#ordersGradient)" dot={{ fill: '#3b82f6', r: 3, strokeWidth: 0 }} activeDot={{ r: 5, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }} />
                </AreaChart>
              )}
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-gray-500 text-sm">No order data for this period.</div>
          )}
        </div>

        {/* Payment Methods - Pie */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-white mb-2">Payment Methods</h3>
          <p className="text-[11px] text-gray-500 mb-4">Customer payment preferences</p>
          {paymentData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={paymentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {paymentData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PAYMENT_COLORS[index % PAYMENT_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-[#1a1a1a] border border-white/20 rounded-xl px-3 py-2 shadow-2xl">
                            <p className="text-xs font-bold text-white">{payload[0].name}: {payload[0].value}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {paymentData.map((entry, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PAYMENT_COLORS[i % PAYMENT_COLORS.length] }}></div>
                      <span className="text-gray-400">{entry.name}</span>
                    </div>
                    <span className="text-white font-medium">{entry.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500 text-sm">No payment data.</div>
          )}
        </div>
      </div>

      {/* Top Products Table */}
      <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-sm font-bold text-white">Top Selling Products</h3>
            <p className="text-[11px] text-gray-500 mt-1">Best performing products by revenue</p>
          </div>
        </div>
        {topProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-[10px] text-gray-500 uppercase tracking-wider font-medium">#</th>
                  <th className="text-left py-3 px-4 text-[10px] text-gray-500 uppercase tracking-wider font-medium">Product</th>
                  <th className="text-center py-3 px-4 text-[10px] text-gray-500 uppercase tracking-wider font-medium">Qty Sold</th>
                  <th className="text-right py-3 px-4 text-[10px] text-gray-500 uppercase tracking-wider font-medium">Revenue</th>
                  <th className="text-right py-3 px-4 text-[10px] text-gray-500 uppercase tracking-wider font-medium">Share</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((product, i) => {
                  const share = totalRevenue > 0 ? (product.revenue / totalRevenue * 100) : 0;
                  return (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 px-4">
                        <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold ${
                          i === 0 ? 'bg-primary/20 text-primary' : 'bg-white/5 text-gray-500'
                        }`}>{i + 1}</span>
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-sm text-white font-medium truncate max-w-[200px]">{product.name}</p>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className="text-sm text-gray-300 font-medium">{product.qty}</span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className="text-sm text-primary font-bold">{product.revenue.toFixed(0)} EGP</span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-16 h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(share, 100)}%` }}></div>
                          </div>
                          <span className="text-xs text-gray-400 w-10 text-right">{share.toFixed(1)}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="h-32 flex items-center justify-center text-gray-500 text-sm">No product sales data for this period.</div>
        )}
      </div>
    </div>
  );
}
