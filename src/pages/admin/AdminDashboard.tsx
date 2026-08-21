import { useState, useEffect, useCallback, useRef } from 'react';
import {
  LayoutDashboard, ShoppingBag, BarChart3, Package, Users, Gift,
  Ticket, Star, DollarSign, Truck, Settings, LogOut, Search, Home, ChevronLeft, ChevronRight, X
} from 'lucide-react';
import { useClerk } from "@clerk/clerk-react";
import { Link } from 'react-router-dom';
import { useProducts } from '../../context/ProductsContext';
import { useOrders } from '../../context/OrdersContext';

import Overview from './components/Overview';
import OrdersAdmin from './components/OrdersAdmin';
import ProductsAdmin from './components/ProductsAdmin';
import AnalyticsAdmin from './components/AnalyticsAdmin';
import UsersAdmin from './components/UsersAdmin';
import GiftsAdmin from './components/GiftsAdmin';
import PromoCodesAdmin from './components/PromoCodesAdmin';
import ReviewsAdmin from './components/ReviewsAdmin';
import FinanceAdmin from './components/FinanceAdmin';
import ShippingAdmin from './components/ShippingAdmin';
import SettingsAdmin from './components/SettingsAdmin';
import PlaceholderSection from './components/PlaceholderSection';
import AdminCommandPalette from './components/AdminCommandPalette';
import NotificationCenter from './components/NotificationCenter';

type Tab = 'overview' | 'orders' | 'analytics' | 'products' | 'users' | 'gifts' | 'promo' | 'reviews' | 'finance' | 'shipping' | 'settings';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'gifts', label: 'Gifts & Offers', icon: Gift },
  { id: 'promo', label: 'Promo Codes', icon: Ticket },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'finance', label: 'Finance', icon: DollarSign },
  { id: 'shipping', label: 'Shipping', icon: Truck },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { signOut } = useClerk();
  const { products } = useProducts();
  const { orders } = useOrders();

  // Click outside to close search dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Inline search results
  const searchResults = searchQuery.trim() === '' ? [] : [
    ...products
      .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.brand.toLowerCase().includes(searchQuery.toLowerCase()))
      .slice(0, 4)
      .map(p => ({ id: `p-${p.id}`, type: 'product' as const, title: p.name, subtitle: `${p.brand} · $${p.price}`, tab: 'products' as Tab })),
    ...orders
      .filter(o => o.id.toLowerCase().includes(searchQuery.toLowerCase()) || (o.customerName || '').toLowerCase().includes(searchQuery.toLowerCase()))
      .slice(0, 4)
      .map(o => ({ id: `o-${o.id}`, type: 'order' as const, title: `Order #${o.id.substring(0, 8)}`, subtitle: `${o.customerName || 'Customer'} · $${o.total.toFixed(2)} · ${o.status}`, tab: 'orders' as Tab })),
  ];

  const handleNavigate = useCallback((tab: string) => {
    setActiveTab(tab as Tab);
  }, []);

  // Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return <Overview />;
      case 'orders': return <OrdersAdmin />;
      case 'analytics': return <AnalyticsAdmin />;
      case 'products': return <ProductsAdmin />;
      case 'users': return <UsersAdmin />;
      case 'gifts': return <GiftsAdmin />;
      case 'promo': return <PromoCodesAdmin />;
      case 'reviews': return <ReviewsAdmin />;
      case 'finance': return <FinanceAdmin />;
      case 'shipping': return <ShippingAdmin />;
      case 'settings': return <SettingsAdmin />;
      default: return <PlaceholderSection title={TABS.find(t => t.id === activeTab)?.label || ''} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex relative overflow-hidden">

      {/* Command Palette */}
      <AdminCommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={handleNavigate}
      />

      {/* Scattered Logo Icons Pattern */}
      <div
        className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: "url('/logo-icon.svg')",
          backgroundSize: "100px 100px",
          backgroundRepeat: "repeat",
          backgroundPosition: "center"
        }}
      ></div>

      {/* Center Glowing Logo */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0 flex items-center justify-center opacity-30">
        <div className="absolute w-[60vw] h-[60vw] max-w-2xl bg-primary/20 blur-[100px] rounded-full animate-[pulse_4s_ease-in-out_infinite]"></div>
        <img
          src="/logo.svg"
          alt="SEMO Background"
          className="w-[70vw] max-w-3xl drop-shadow-[0_0_40px_rgba(171,85,247,0.8)] animate-[pulse_4s_ease-in-out_infinite]"
        />
      </div>

      {/* Sidebar */}
      <div className={`${isSidebarCollapsed ? 'w-20' : 'w-64'} transition-all duration-300 border-r border-white/10 bg-black/40 backdrop-blur-md flex flex-col h-screen sticky top-0 shrink-0 hidden md:flex relative z-50`}>
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="absolute -right-3 top-6 bg-[#1a1a1a] hover:bg-[#2a2a2a] text-gray-300 rounded-full p-1.5 border border-white/10 z-50 transition-colors shadow-lg"
        >
          {isSidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        <div className={`p-6 border-b border-white/10 flex items-center justify-center h-[88px]`}>
          <div className="flex items-center justify-center w-full">
            {isSidebarCollapsed ? (
              <img src="/logo-icon.svg" alt="SEMO" className="w-8 h-8 object-contain shrink-0 drop-shadow-[0_0_15px_rgba(171,85,247,0.8)] animate-pulse" />
            ) : (
              <img src="/logo.svg" alt="SEMO" className="h-8 object-contain drop-shadow-[0_0_20px_rgba(171,85,247,0.8)] animate-[pulse_3s_ease-in-out_infinite]" />
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
          <nav className="space-y-1 px-3">
            {TABS.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as Tab)}
                  className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id
                      ? 'bg-primary/10 text-primary border border-primary/20'
                      : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                  title={isSidebarCollapsed ? tab.label : undefined}
                >
                  <Icon size={18} className="shrink-0" />
                  {!isSidebarCollapsed && <span className="truncate">{tab.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 flex justify-center items-center h-16">
          <p className={`text-gray-500 font-medium tracking-widest uppercase ${isSidebarCollapsed ? 'text-[10px]' : 'text-xs'}`}>
            admin
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen relative z-10 bg-transparent">

        {/* Top Navbar */}
        <div className="sticky top-0 z-40 bg-[#0a0a0a]/80 backdrop-blur-md border border-white/40 rounded-3xl mx-4 mt-4 px-6 py-4 flex items-center justify-between h-[88px]">
          <div className="flex flex-col">
            <h1 className="text-xl font-medium tracking-widest uppercase text-white mb-1">{TABS.find(t => t.id === activeTab)?.label}</h1>
            <p className="text-[11px] text-gray-400">Welcome, <span className="text-white font-medium">admin</span> <span className="text-primary">• Admin</span></p>
          </div>

          <div className="flex items-center gap-3">
            {/* Inline Search */}
            <div ref={searchRef} className="relative hidden md:block">
              <div className={`flex items-center bg-[#111] border rounded-xl px-3 py-2 transition-colors w-64 ${isSearchFocused ? 'border-primary/50' : 'border-white/10'}`}>
                <Search size={16} className={`mr-2 shrink-0 transition-colors ${isSearchFocused ? 'text-primary' : 'text-gray-500'}`} />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  placeholder="Search..."
                  className="bg-transparent border-none outline-none text-xs text-white w-full placeholder:text-gray-600"
                />
                {searchQuery ? (
                  <button onClick={() => { setSearchQuery(''); searchInputRef.current?.focus(); }} className="text-gray-500 hover:text-white transition-colors shrink-0">
                    <X size={14} />
                  </button>
                ) : (
                  <button
                    onClick={() => setIsCommandPaletteOpen(true)}
                    className="ml-1 px-1.5 py-0.5 rounded bg-white/5 text-gray-500 hover:text-primary text-[10px] font-mono border border-white/5 shrink-0 cursor-pointer transition-colors"
                    title="Quick Navigation (Ctrl+K)"
                  >
                    ⌘ K
                  </button>
                )}
              </div>

              {/* Inline Search Dropdown */}
              {isSearchFocused && searchQuery.trim() !== '' && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-[#0e0e0e] border border-white/10 rounded-xl shadow-[0_15px_50px_rgba(0,0,0,0.7)] overflow-hidden z-[100] animate-in fade-in slide-in-from-top-2 duration-150">
                  {searchResults.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-gray-600">
                      No results for "{searchQuery}"
                    </div>
                  ) : (
                    <div className="py-1 max-h-[300px] overflow-y-auto custom-scrollbar">
                      {searchResults.map(result => (
                        <button
                          key={result.id}
                          onClick={() => {
                            setActiveTab(result.tab);
                            setSearchQuery('');
                            setIsSearchFocused(false);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-white/5 transition-colors"
                        >
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${result.type === 'product' ? 'bg-blue-500/10 text-blue-400' : 'bg-green-500/10 text-green-400'
                            }`}>
                            {result.type === 'product' ? <Package size={14} /> : <ShoppingBag size={14} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-white truncate">{result.title}</div>
                            <div className="text-[10px] text-gray-600 truncate">{result.subtitle}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notification Center */}
            <NotificationCenter onNavigate={handleNavigate} />

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Link to="/" className="hidden lg:flex items-center gap-2 px-4 h-10 bg-[#231b0a] hover:bg-[#33260e] text-[#d4a84d] border border-[#3b2d12] rounded-xl text-xs font-medium transition-colors shrink-0">
                <Home size={14} />
                <span>Back to store</span>
              </Link>

              <button className="hidden sm:flex items-center justify-center px-4 h-10 bg-[#111] border border-white/10 rounded-xl text-gray-400 hover:text-white transition-colors text-xs font-medium shrink-0">
                عربي
              </button>

              <button onClick={() => signOut()} className="flex items-center gap-2 px-4 h-10 bg-[#111] hover:bg-[#1a1a1a] text-gray-300 hover:text-white border border-white/10 rounded-xl text-xs font-medium transition-colors shrink-0">
                <LogOut size={14} className="text-[#d4a84d]" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-8">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
