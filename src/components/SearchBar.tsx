import { useState, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { Link } from 'react-router-dom';

export default function SearchBar() {
  const { products } = useProducts();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredProducts = query.trim() === '' 
    ? [] 
    : products.filter(p => 
        p.isActive !== false &&
        (p.name.toLowerCase().includes(query.toLowerCase()) || 
        p.brand.toLowerCase().includes(query.toLowerCase()))
      ).slice(0, 5); // Limit to 5 results for dropdown

  return (
    <div ref={containerRef} className="relative flex items-center justify-end">
      {/* Search Icon Trigger */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`hover:text-primary transition-colors shrink-0 flex items-center justify-center w-8 h-8 rounded-full ${isOpen ? 'text-primary bg-black/5 dark:bg-white/5' : 'text-gray-700 dark:text-gray-300'}`}
        aria-label="Search"
      >
        <Search size={18} strokeWidth={1.5} />
      </button>

      {/* Dropdown Container (Search Input + Results) */}
      {isOpen && (
        <div className="absolute top-full right-0 mt-4 w-[320px] md:w-[400px] bg-white/95 dark:bg-[#0a0a0a]/95 backdrop-blur-xl border border-gray-200 dark:border-white/10 rounded-2xl shadow-[0_10px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_10px_50px_rgba(0,0,0,0.8)] overflow-hidden z-[100] animate-in fade-in slide-in-from-top-4 duration-300 flex flex-col">
          
          {/* Search Input */}
          <div className="relative border-b border-gray-200 dark:border-white/10 p-4">
            <Search size={16} className="absolute left-7 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={"Search products..."}
              className="w-full bg-black/5 dark:bg-white/5 border border-transparent rounded-full py-2.5 pl-10 pr-10 text-sm text-black dark:text-white placeholder:text-gray-500 outline-none focus:border-primary/50 focus:bg-black/10 dark:focus:bg-white/10 transition-all duration-300 shadow-none"
            />
            {query && (
              <button 
                onClick={() => setQuery('')} 
                className="absolute right-7 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black dark:hover:text-white"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Results Area */}
          <div className="flex flex-col max-h-[60vh] overflow-y-auto scrollbar-hide">
            {query.trim() === '' ? (
              <div className="p-6 text-center text-xs text-gray-500 py-10">
                Start typing to search...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-6 text-center text-xs text-gray-400 py-10">
                No results found for "{query}"
              </div>
            ) : (
              <div className="py-2">
                {filteredProducts.map(product => (
                  <Link 
                    key={product.id}
                    to={`/product/${product.id}`}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-4 p-3 px-4 hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                  >
                    <div className="w-12 h-12 bg-black/5 dark:bg-white/5 rounded-lg flex items-center justify-center p-1 shrink-0 group-hover:bg-black/10 dark:group-hover:bg-white/10 transition-colors">
                      {product.image ? (
                        <img src={product.image} alt={product.name} className="w-full h-full object-contain" />
                      ) : (
                        <span className="text-[8px] text-gray-500 uppercase">{product.brand}</span>
                      )}
                    </div>
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="text-[9px] text-primary uppercase tracking-widest">{product.brand}</span>
                      <span className="text-sm text-black dark:text-white font-medium truncate group-hover:text-primary transition-colors">{product.name}</span>
                    </div>
                    <span className="text-sm font-bold text-gray-800 dark:text-gray-300 shrink-0">
                      {(product.discountPercentage || 0) > 0 ? (
                        <span className="text-red-500">{(product.price * (1 - (product.discountPercentage || 0) / 100)).toFixed(0)} EGP</span>
                      ) : (
                        <span>{product.price} EGP</span>
                      )}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
