import { X, Minus, Plus, ShoppingBag, ArrowRight, Gift, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import { useEligibleGifts } from '../hooks/useEligibleGifts';
import { useOffers } from '../context/OffersContext';
import { type Product } from '../context/ProductsContext';
import { useState } from 'react';
import GiftSelectionModal from './GiftSelectionModal';

export default function CartSidebar() {
  const { isCartOpen, setIsCartOpen, items, updateQuantity, removeFromCart, cartTotal, addToCart } = useCart();
  const { offerProgress } = useEligibleGifts();
  const { claimGift } = useOffers();
  const [claimedStatus, setClaimedStatus] = useState<Record<string, boolean>>({});
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [selectedOfferToClaim, setSelectedOfferToClaim] = useState<any>(null);

  const handleClaimGiftClick = (progress: any) => {
    setSelectedOfferToClaim(progress);
    setGiftModalOpen(true);
  };

  const handleGiftSelected = (product: Product) => {
    if (selectedOfferToClaim) {
      addToCart({
        productId: product.id,
        name: `${product.name} (FREE GIFT)`,
        price: 0,
        image: product.image,
        brand: product.brand || 'Gift'
      });
      claimGift(selectedOfferToClaim.offerId);
      setClaimedStatus(prev => ({ ...prev, [selectedOfferToClaim.offerId]: true }));
      setGiftModalOpen(false);
      setSelectedOfferToClaim(null);
    }
  };

  if (!isCartOpen) return null;

  return (
    <>
      <GiftSelectionModal 
        isOpen={giftModalOpen} 
        onClose={() => setGiftModalOpen(false)} 
        onSelectGift={handleGiftSelected} 
        eligibleGiftIds={selectedOfferToClaim?.giftProductId ? selectedOfferToClaim.giftProductId.split(',').filter(Boolean) : []}
      />
      <div 
        className="fixed inset-0 bg-black/20 dark:bg-black/40 backdrop-blur-[2px] z-50 transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />
      <div className="fixed top-0 right-0 h-full w-full max-w-sm bg-white dark:bg-[#0a0a0a] border-l border-gray-200 dark:border-white/10 z-50 flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        <div className="p-5 border-b border-gray-200 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg font-semibold text-black dark:text-white">
            <ShoppingBag size={18} className="text-primary" />
            <h2>Your Cart</h2>
          </div>
          <button 
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-md transition-colors text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-muted-foreground space-y-3">
              <ShoppingBag size={32} className="opacity-20" />
              <p className="text-sm">Your cart is empty</p>
            </div>
          ) : (
            items.map(item => (
              <div key={item.id} className="flex gap-4 p-3 rounded-lg border border-gray-200 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.02] hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors">
                <div className="w-16 h-16 bg-black/5 dark:bg-white/5 rounded-md overflow-hidden flex-shrink-0 p-1">
                  <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                </div>
                <div className="flex-1 flex flex-col justify-between py-0.5">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-xs text-black dark:text-gray-200 line-clamp-1">{item.name}</h3>
                      <p className="text-[10px] text-gray-500 dark:text-muted-foreground mt-0.5 uppercase tracking-wider">{item.brand}</p>
                      {(item.size || item.color) && (
                        <div className="flex items-center gap-2 mt-1">
                          {item.color && (
                            <span 
                              className="w-3 h-3 rounded-full border border-white/20 inline-block shadow-sm" 
                              style={{ backgroundColor: item.color }} 
                              title={`Color: ${item.color}`}
                            />
                          )}
                          {item.size && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-300 font-medium">
                              Size {item.size}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <p className="font-bold text-sm text-primary">${item.price}</p>
                    <div className="flex items-center gap-2 bg-black/5 dark:bg-black/40 rounded p-0.5 border border-gray-200 dark:border-white/5">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1 hover:text-primary transition-colors text-gray-500 dark:text-gray-400"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-xs font-medium w-4 text-center text-black dark:text-white">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1 hover:text-primary transition-colors text-gray-500 dark:text-gray-400"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {offerProgress.length > 0 && (
          <div className="px-5 mb-5 space-y-3">
            {offerProgress.map((progress, i) => {
              const isJustClaimed = claimedStatus[progress.offerId];
              const percentage = Math.min(100, Math.round((progress.currentQuantity / progress.requiredQuantity) * 100));
              
              if (progress.isUnlocked && !isJustClaimed) {
                return (
                  <div key={i} className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 p-4 rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.15)] animate-in fade-in zoom-in duration-500">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center text-green-500 animate-bounce">
                        <Gift size={20} />
                      </div>
                      <div>
                        <h4 className="font-bold text-green-500 text-sm">🎉 Gift Unlocked!</h4>
                        <p className="text-xs text-green-600 dark:text-green-400 font-medium">{progress.offerTitle}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleClaimGiftClick(progress)}
                      className="w-full py-2 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg text-sm transition-colors shadow-lg shadow-green-500/30"
                    >
                      Claim Free Gift
                    </button>
                  </div>
                );
              }
              
              if (isJustClaimed) {
                return (
                  <div key={i} className="bg-black/5 dark:bg-white/5 border border-white/10 p-3 rounded-xl flex items-center gap-3">
                    <CheckCircle2 className="text-green-500" size={20} />
                    <div>
                      <h4 className="font-bold text-sm text-black dark:text-white">Gift Claimed</h4>
                      <p className="text-xs text-gray-500">{progress.offerTitle} added to cart</p>
                    </div>
                  </div>
                );
              }
              
              return (
                <div key={i} className="bg-black/5 dark:bg-black/40 border border-gray-200 dark:border-white/5 p-4 rounded-xl">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-xs font-medium text-black dark:text-white line-clamp-1">{progress.offerTitle}</p>
                    <span className="text-[10px] font-bold text-primary whitespace-nowrap ml-2 bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
                      {progress.remainingQuantity} more to go
                    </span>
                  </div>
                  
                  <div className="w-full h-2 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden mb-1.5">
                    <div 
                      className="h-full bg-gradient-to-r from-primary to-fuchsia-500 transition-all duration-500 ease-out"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 text-right">
                    {progress.currentQuantity} / {progress.requiredQuantity} items
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {items.length > 0 && (
          <div className="p-5 border-t border-gray-200 dark:border-white/10 bg-white dark:bg-[#0a0a0a]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-500 dark:text-muted-foreground">Total</span>
              <span className="text-xl font-bold text-black dark:text-white">${cartTotal.toFixed(2)}</span>
            </div>
            <Link 
              to="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-medium py-3 rounded-lg transition-colors text-sm"
            >
              Checkout
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
