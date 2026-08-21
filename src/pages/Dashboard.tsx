import { useUser, useClerk } from "@clerk/clerk-react";
import { LogOut, Package, Heart, Settings, User } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useWishlist } from "../context/WishlistContext";
import { useOrders } from "../context/OrdersContext";
import ProductCard from "../components/ProductCard";

export default function Dashboard() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const { wishlistItems } = useWishlist();
  const { orders } = useOrders();
  
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'wishlist' | 'settings'>('profile');

  if (!user) return null;

  return (
    <div className="min-h-screen pt-32 pb-24 bg-background">
      <div className="container mx-auto px-4 max-w-5xl">
        <h1 className="text-3xl font-black uppercase tracking-wider mb-10 text-white" style={{ fontFamily: "'Montserrat', sans-serif" }}>
          Customer Dashboard
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="md:col-span-1 space-y-4">
            <div className="bg-white/[0.02] border border-white/5 p-6 rounded-2xl flex flex-col items-center text-center">
              <img src={user.imageUrl} alt={user.fullName || "User"} className="w-24 h-24 rounded-full mb-4 border-2 border-primary/50 shadow-[0_0_15px_rgba(171,85,247,0.3)]" />
              <h2 className="font-bold text-lg text-white mb-1">{user.fullName}</h2>
              <p className="text-xs text-gray-400 truncate w-full">{user.primaryEmailAddress?.emailAddress}</p>
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden flex flex-col">
              <button 
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-3 px-6 py-4 text-sm font-medium transition-colors ${activeTab === 'profile' ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'text-gray-400 hover:text-white hover:bg-white/5 border-l-2 border-transparent'}`}
              >
                <User size={16} /> Profile
              </button>
              <button 
                onClick={() => setActiveTab('orders')}
                className={`flex items-center gap-3 px-6 py-4 text-sm font-medium transition-colors ${activeTab === 'orders' ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'text-gray-400 hover:text-white hover:bg-white/5 border-l-2 border-transparent'}`}
              >
                <Package size={16} /> Orders
              </button>
              <button 
                onClick={() => setActiveTab('wishlist')}
                className={`flex items-center gap-3 px-6 py-4 text-sm font-medium transition-colors ${activeTab === 'wishlist' ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'text-gray-400 hover:text-white hover:bg-white/5 border-l-2 border-transparent'}`}
              >
                <Heart size={16} /> Wishlist
              </button>
              <button 
                onClick={() => setActiveTab('settings')}
                className={`flex items-center gap-3 px-6 py-4 text-sm font-medium transition-colors ${activeTab === 'settings' ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'text-gray-400 hover:text-white hover:bg-white/5 border-l-2 border-transparent'}`}
              >
                <Settings size={16} /> Settings
              </button>
            </div>

            <button 
              onClick={() => signOut()} 
              className="w-full flex items-center justify-center gap-2 px-6 py-4 text-sm font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-2xl transition-colors uppercase tracking-widest"
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>

          {/* Main Content Area */}
          <div className="md:col-span-3 space-y-6">
            {activeTab === 'profile' && (
              <>
                <div className="bg-white/[0.02] border border-white/5 p-8 rounded-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none group-hover:bg-primary/10 transition-all duration-700"></div>
                  
                  <h3 className="text-xl font-semibold mb-6 text-white relative z-10">Account Overview</h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative z-10">
                    <div className="p-5 border border-white/10 bg-black/40 rounded-xl">
                      <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Full Name</p>
                      <p className="font-medium text-gray-200">{user.fullName || "Not provided"}</p>
                    </div>
                    <div className="p-5 border border-white/10 bg-black/40 rounded-xl">
                      <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Email</p>
                      <p className="font-medium text-gray-200">{user.primaryEmailAddress?.emailAddress}</p>
                    </div>
                    <div className="p-5 border border-white/10 bg-black/40 rounded-xl">
                      <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Joined Date</p>
                      <p className="font-medium text-gray-200">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}</p>
                    </div>
                    <div className="p-5 border border-white/10 bg-black/40 rounded-xl flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Status</p>
                        <p className="font-medium text-green-400 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Active
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'orders' && (
              <div className="bg-white/[0.02] border border-white/5 p-8 rounded-2xl">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-white">Your Orders</h3>
                  <Link to="/shop" className="text-xs text-primary hover:text-primary/80 uppercase tracking-widest">Shop Now ›</Link>
                </div>
                
                {orders.length === 0 ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center border-2 border-dashed border-white/10 rounded-xl bg-black/20">
                    <Package size={48} className="text-gray-600 mb-4" />
                    <p className="text-gray-400 font-medium mb-1">No orders yet</p>
                    <p className="text-xs text-gray-500">Your recent purchases will appear here.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map(order => (
                      <div key={order.id} className="border border-white/10 bg-black/40 p-5 rounded-xl">
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-4 border-b border-white/5 pb-4">
                          <div>
                            <p className="text-[10px] text-gray-500 uppercase tracking-widest">Order ID</p>
                            <p className="font-mono text-white font-medium">{order.id}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-gray-500 uppercase tracking-widest">Date Placed</p>
                            <p className="text-gray-300 text-sm">{new Date(order.date).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-gray-500 uppercase tracking-widest">Total Amount</p>
                            <p className="text-primary font-bold">{order.total.toFixed(2)} EGP</p>
                          </div>
                          <div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              order.status === 'Processing' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                              order.status === 'Shipped' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                              order.status === 'Delivered' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                              'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <p className="text-xs font-medium text-gray-400">Items ({order.items.length})</p>
                          <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
                            {order.items.map(item => (
                              <div key={`${item.id}-${item.size}-${item.color}`} className="flex items-center gap-3 bg-white/5 border border-white/5 p-2 rounded-lg shrink-0 w-48">
                                <div className="w-10 h-10 bg-white/5 rounded p-1 shrink-0">
                                  <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs text-gray-200 line-clamp-1">{item.name}</p>
                                  <p className="text-[10px] text-gray-500">Qty: {item.quantity}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div className="bg-white/[0.02] border border-white/5 p-8 rounded-2xl">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-white">Your Wishlist</h3>
                  <span className="text-xs text-gray-400">{wishlistItems.length} items</span>
                </div>
                
                {wishlistItems.length === 0 ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center border-2 border-dashed border-white/10 rounded-xl bg-black/20">
                    <Heart size={48} className="text-gray-600 mb-4" />
                    <p className="text-gray-400 font-medium mb-1">Your wishlist is empty</p>
                    <p className="text-xs text-gray-500 mb-6">Save items you love to view them later.</p>
                    <Link to="/shop" className="px-6 py-2 bg-primary hover:bg-primary/80 text-white text-xs font-bold rounded-lg transition-colors uppercase tracking-widest">Explore Shop</Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {wishlistItems.map(item => (
                      <ProductCard key={item.id} {...item} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="bg-white/[0.02] border border-white/5 p-8 rounded-2xl">
                <h3 className="text-xl font-semibold text-white mb-6">Account Settings</h3>
                
                <div className="space-y-6">
                  {/* Appearance */}
                  <div className="border border-white/10 bg-black/40 p-5 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-200 mb-1">Dark Mode</p>
                      <p className="text-xs text-gray-500">Currently fixed to dark mode theme.</p>
                    </div>
                    <div className="w-10 h-5 bg-primary/20 rounded-full relative cursor-not-allowed">
                      <div className="absolute right-1 top-1 w-3 h-3 bg-primary rounded-full"></div>
                    </div>
                  </div>

                  {/* Notifications */}
                  <div className="border border-white/10 bg-black/40 p-5 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-200 mb-1">Email Notifications</p>
                      <p className="text-xs text-gray-500">Receive order updates and promotions.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>

                  <div className="border border-white/10 bg-black/40 p-5 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-200 mb-1">SMS Alerts</p>
                      <p className="text-xs text-gray-500">Receive delivery tracking alerts via SMS.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" />
                      <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
