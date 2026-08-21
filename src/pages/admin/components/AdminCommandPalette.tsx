import { useState, useEffect, useRef, useMemo } from 'react';
import { Search, X, Package, ShoppingBag, Users, Star, DollarSign, Ticket, Gift, BarChart3, Truck, Settings, LayoutDashboard, ArrowRight } from 'lucide-react';
import { useProducts } from '../../../context/ProductsContext';
import { useOrders } from '../../../context/OrdersContext';

interface AdminCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: string) => void;
}

type ResultItem = {
  id: string;
  type: 'tab' | 'product' | 'order';
  icon: any;
  title: string;
  subtitle: string;
  action: () => void;
};

const TAB_ITEMS = [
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
];

export default function AdminCommandPalette({ isOpen, onClose, onNavigate }: AdminCommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { products } = useProducts();
  const { orders } = useOrders();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const results: ResultItem[] = useMemo(() => {
    const q = query.toLowerCase().trim();
    const items: ResultItem[] = [];

    // Navigation tabs
    const matchedTabs = q === ''
      ? TAB_ITEMS
      : TAB_ITEMS.filter(t => t.label.toLowerCase().includes(q));
    
    matchedTabs.forEach(tab => {
      items.push({
        id: `tab-${tab.id}`,
        type: 'tab',
        icon: tab.icon,
        title: tab.label,
        subtitle: 'Navigate to section',
        action: () => { onNavigate(tab.id); onClose(); },
      });
    });

    if (q !== '') {
      // Products
      const matchedProducts = products
        .filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.id.includes(q))
        .slice(0, 5);
      
      matchedProducts.forEach(p => {
        items.push({
          id: `product-${p.id}`,
          type: 'product',
          icon: Package,
          title: p.name,
          subtitle: `${p.brand} · $${p.price} · Stock: ${p.stock}`,
          action: () => { onNavigate('products'); onClose(); },
        });
      });

      // Orders
      const matchedOrders = orders
        .filter(o => 
          o.id.toLowerCase().includes(q) || 
          (o.customerName || '').toLowerCase().includes(q) ||
          (o.customerPhone || '').includes(q)
        )
        .slice(0, 5);
      
      matchedOrders.forEach(o => {
        items.push({
          id: `order-${o.id}`,
          type: 'order',
          icon: ShoppingBag,
          title: `Order #${o.id.substring(0, 8)}`,
          subtitle: `${o.customerName || 'Customer'} · $${o.total.toFixed(2)} · ${o.status}`,
          action: () => { onNavigate('orders'); onClose(); },
        });
      });
    }

    return items;
  }, [query, products, orders, onNavigate, onClose]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault();
        results[selectedIndex].action();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex, onClose]);

  // Scroll selected into view
  useEffect(() => {
    if (listRef.current) {
      const selected = listRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      if (selected) {
        selected.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  // Reset selection when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const groupedResults = {
    tabs: results.filter(r => r.type === 'tab'),
    products: results.filter(r => r.type === 'product'),
    orders: results.filter(r => r.type === 'order'),
  };

  let globalIndex = -1;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] animate-in fade-in duration-150"
        onClick={onClose}
      />

      {/* Command Palette */}
      <div className="fixed top-[20%] left-1/2 -translate-x-1/2 z-[201] w-[90%] max-w-lg animate-in fade-in slide-in-from-top-4 zoom-in-95 duration-200">
        <div className="bg-[#0e0e0e] border border-white/10 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.6)] overflow-hidden">
          
          {/* Search Input */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
            <Search size={18} className="text-gray-500 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search orders, products, sections..."
              className="flex-1 bg-transparent text-sm text-white placeholder:text-gray-600 outline-none"
            />
            {query && (
              <button onClick={() => setQuery('')} className="text-gray-600 hover:text-gray-300 transition-colors">
                <X size={16} />
              </button>
            )}
            <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded bg-white/5 text-gray-600 text-[10px] font-mono border border-white/5">
              ESC
            </kbd>
          </div>

          {/* Results */}
          <div ref={listRef} className="max-h-[50vh] overflow-y-auto py-2 custom-scrollbar">
            {results.length === 0 ? (
              <div className="px-5 py-10 text-center text-xs text-gray-600">
                No results found for "{query}"
              </div>
            ) : (
              <>
                {groupedResults.tabs.length > 0 && (
                  <div>
                    <div className="px-5 py-2 text-[10px] text-gray-600 uppercase tracking-widest font-medium">
                      {query ? 'Sections' : 'Quick Navigation'}
                    </div>
                    {groupedResults.tabs.map(item => {
                      globalIndex++;
                      const idx = globalIndex;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          data-index={idx}
                          onClick={item.action}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          className={`w-full flex items-center gap-3 px-5 py-2.5 text-left transition-colors ${
                            selectedIndex === idx ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          <Icon size={16} className="shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">{item.title}</div>
                          </div>
                          <ArrowRight size={14} className={`shrink-0 transition-opacity ${selectedIndex === idx ? 'opacity-100' : 'opacity-0'}`} />
                        </button>
                      );
                    })}
                  </div>
                )}

                {groupedResults.products.length > 0 && (
                  <div>
                    <div className="px-5 py-2 mt-2 text-[10px] text-gray-600 uppercase tracking-widest font-medium border-t border-white/5 pt-3">
                      Products
                    </div>
                    {groupedResults.products.map(item => {
                      globalIndex++;
                      const idx = globalIndex;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          data-index={idx}
                          onClick={item.action}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          className={`w-full flex items-center gap-3 px-5 py-2.5 text-left transition-colors ${
                            selectedIndex === idx ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          <Icon size={16} className="shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">{item.title}</div>
                            <div className="text-[11px] text-gray-600 truncate">{item.subtitle}</div>
                          </div>
                          <ArrowRight size={14} className={`shrink-0 transition-opacity ${selectedIndex === idx ? 'opacity-100' : 'opacity-0'}`} />
                        </button>
                      );
                    })}
                  </div>
                )}

                {groupedResults.orders.length > 0 && (
                  <div>
                    <div className="px-5 py-2 mt-2 text-[10px] text-gray-600 uppercase tracking-widest font-medium border-t border-white/5 pt-3">
                      Orders
                    </div>
                    {groupedResults.orders.map(item => {
                      globalIndex++;
                      const idx = globalIndex;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          data-index={idx}
                          onClick={item.action}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          className={`w-full flex items-center gap-3 px-5 py-2.5 text-left transition-colors ${
                            selectedIndex === idx ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          <Icon size={16} className="shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">{item.title}</div>
                            <div className="text-[11px] text-gray-600 truncate">{item.subtitle}</div>
                          </div>
                          <ArrowRight size={14} className={`shrink-0 transition-opacity ${selectedIndex === idx ? 'opacity-100' : 'opacity-0'}`} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-white/5 px-5 py-3 flex items-center justify-between text-[10px] text-gray-600">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/5 font-mono">↑↓</kbd> Navigate</span>
              <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/5 font-mono">↵</kbd> Select</span>
              <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/5 font-mono">Esc</kbd> Close</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
