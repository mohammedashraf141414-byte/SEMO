import { X, Gift } from 'lucide-react';
import { useProducts, type Product } from '../context/ProductsContext';
import { useEffect, useState } from 'react';

interface GiftSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectGift: (product: Product) => void;
  eligibleGiftIds?: string[];
}

export default function GiftSelectionModal({ isOpen, onClose, onSelectGift, eligibleGiftIds }: GiftSelectionModalProps) {
  const { products } = useProducts();
  const giftProducts = products.filter(p => {
    if (p.stock <= 0) return false;
    if (eligibleGiftIds && eligibleGiftIds.length > 0) {
      // If it's explicitly allowed by the offer, it's a gift!
      return eligibleGiftIds.includes(p.id);
    }
    // If no specific gifts selected, fallback to only showing dedicated gift products
    return p.isGift;
  });
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setSelectedProductId(null);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-4xl bg-white dark:bg-[#0a0a0a] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300 border border-gray-200 dark:border-white/10">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-100 dark:border-white/5 flex items-center justify-between relative overflow-hidden bg-gradient-to-r from-primary/10 via-transparent to-primary/5">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-fuchsia-500 to-pink-500"></div>
          
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-fuchsia-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/30">
              <Gift size={24} className="animate-bounce" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-black dark:text-white uppercase tracking-wide">Choose Your Free Gift! 🎉</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">You've unlocked a reward. Select one item below.</p>
            </div>
          </div>
          
          <button 
            onClick={onClose}
            className="w-10 h-10 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 rounded-full flex items-center justify-center text-gray-500 dark:text-gray-400 transition-colors relative z-10"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 bg-gray-50 dark:bg-black/20">
          {giftProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Gift size={48} className="text-gray-300 dark:text-white/10 mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Gifts Available</h3>
              <p className="text-gray-500 dark:text-gray-400">Currently, there are no gift products in stock.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {giftProducts.map((product) => {
                const isSelected = selectedProductId === product.id;
                return (
                  <div 
                    key={product.id}
                    onClick={() => setSelectedProductId(product.id)}
                    className={`relative group cursor-pointer rounded-2xl border-2 transition-all duration-300 overflow-hidden bg-white dark:bg-[#111] ${
                      isSelected 
                        ? 'border-primary shadow-[0_0_20px_rgba(171,85,247,0.3)] scale-[1.02]' 
                        : 'border-gray-200 dark:border-white/5 hover:border-primary/50 hover:shadow-lg'
                    }`}
                  >
                    <div className="aspect-square bg-gray-100 dark:bg-black p-4 flex items-center justify-center relative">
                      {product.image ? (
                        <img src={product.image} alt={product.name} className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal" />
                      ) : (
                        <Gift size={40} className="text-gray-300 dark:text-white/20" />
                      )}
                      
                      {/* Selection Overlay */}
                      {isSelected && (
                        <div className="absolute inset-0 bg-primary/10 flex items-center justify-center">
                          <div className="bg-primary text-white w-12 h-12 rounded-full flex items-center justify-center shadow-lg animate-in zoom-in">
                            <span className="font-bold text-xl">✓</span>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="p-4">
                      <p className="text-[10px] uppercase font-bold text-primary tracking-widest mb-1">Free Reward</p>
                      <h3 className="font-bold text-black dark:text-white text-sm line-clamp-2">{product.name}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{product.stock} left in stock</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 dark:border-white/5 bg-white dark:bg-[#0a0a0a] flex items-center justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-3 rounded-xl font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button 
            disabled={!selectedProductId}
            onClick={() => {
              if (selectedProductId) {
                const product = products.find(p => p.id === selectedProductId);
                if (product) onSelectGift(product);
              }
            }}
            className="px-8 py-3 bg-gradient-to-r from-primary to-fuchsia-600 hover:from-primary/90 hover:to-fuchsia-500 text-white font-black rounded-xl transition-all shadow-lg shadow-primary/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            Claim Selected Gift
            <Gift size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
