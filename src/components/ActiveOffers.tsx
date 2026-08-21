import { useOffers } from '../context/OffersContext';
import { Gift, ArrowRight, Flame, Tag, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEligibleGifts } from '../hooks/useEligibleGifts';
import { useCart } from '../context/CartContext';
import { type Product } from '../context/ProductsContext';
import { useState } from 'react';
import GiftSelectionModal from './GiftSelectionModal';

export default function ActiveOffers() {
  const { offers, claimGift } = useOffers();
  const { unlockedGifts } = useEligibleGifts();
  const { addToCart, setIsCartOpen } = useCart();
  const activeOffers = offers.filter(o => o.isActive);

  const [claimedStatus, setClaimedStatus] = useState<Record<string, boolean>>({});
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [selectedOfferToClaim, setSelectedOfferToClaim] = useState<any>(null);

  const handleClaimClick = (offer: any, unlockedGift: any) => {
    setSelectedOfferToClaim({ offer, unlockedGift });
    setGiftModalOpen(true);
  };

  const handleGiftSelected = (product: Product) => {
    if (selectedOfferToClaim) {
      const { offer } = selectedOfferToClaim;
      addToCart({
        productId: product.id,
        name: `${product.name} (FREE GIFT)`,
        price: 0,
        image: product.image,
        brand: product.brand || 'Gift'
      });
      claimGift(offer.id);
      setClaimedStatus(prev => ({ ...prev, [offer.id]: true }));
      setGiftModalOpen(false);
      setSelectedOfferToClaim(null);
      setIsCartOpen(true);
    }
  };

  if (activeOffers.length === 0) return null;

  return (
    <>
      <GiftSelectionModal 
        isOpen={giftModalOpen} 
        onClose={() => setGiftModalOpen(false)} 
        onSelectGift={handleGiftSelected} 
        eligibleGiftIds={selectedOfferToClaim?.unlockedGift?.giftProductId ? selectedOfferToClaim.unlockedGift.giftProductId.split(',').filter(Boolean) : []}
      />
      <div className="w-full relative mt-0 mb-4 ">
      {/* Dynamic Background for the section */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent opacity-50 blur-3xl pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center justify-center mb-12 text-center">
          <div className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 mb-4 animate-pulse">
            <Flame className="text-red-500" size={16} />
            <span className="text-xs font-bold text-red-500 uppercase tracking-widest">Limited Time Deals</span>
            <Flame className="text-red-500" size={16} />
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-primary to-white tracking-wider uppercase drop-shadow-[0_0_15px_rgba(171,85,247,0.3)]">
            Exclusive Offers
          </h2>
          <p className="text-gray-400 mt-4 max-w-lg text-sm">Grab these premium deals before they are gone. Unbeatable value for our most exclusive collection.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {activeOffers.map((offer) => (
            <div
              key={offer.id}
              className="group relative rounded-[2rem] p-[2px] overflow-hidden bg-white/5 border-white/10 hover:bg-gradient-to-br hover:from-primary hover:via-fuchsia-500 hover:to-pink-500 transition-all duration-500 hover:-translate-y-2 shadow-lg hover:shadow-[0_15px_40px_-10px_rgba(171,85,247,0.4)]"
            >
              {/* Inner Card Container */}
              <div className="relative h-full bg-[#050505] rounded-[calc(2rem-2px)] overflow-hidden flex flex-col">
                
                {/* Image Section */}
                <div className="relative w-full h-56 bg-black overflow-hidden group-hover:bg-primary/5 transition-colors duration-500">
                  {offer.bannerImage ? (
                    <>
                      <div className="absolute inset-0 bg-primary/10 mix-blend-overlay group-hover:opacity-0 transition-opacity duration-500 z-10" />
                      <img
                        src={offer.bannerImage}
                        alt={offer.bannerTitle}
                        className="w-full h-full object-fit p-4 transition-transform duration-700 group-hover:scale-110"
                      />
                    </>
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-primary/20 flex items-center justify-center">
                      <Gift size={50} className="text-primary/30" />
                    </div>
                  )}
                  
                  {/* Badge */}
                  <div className="absolute top-4 left-4 z-20">
                    <div className="bg-gradient-to-r from-red-600 to-red-500 text-white px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-1.5 shadow-[0_0_15px_rgba(239,68,68,0.6)] animate-bounce">
                      <Tag size={12} />
                      Hot Deal
                    </div>
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-6 flex flex-col flex-1 relative bg-gradient-to-b from-transparent to-black/50">

                  
                  <h3 className="text-xl font-bold text-white mb-2 line-clamp-1 group-hover:text-primary transition-colors duration-300 pr-8">
                    {offer.bannerTitle}
                  </h3>

                  <p className="text-sm text-gray-400 mb-6 line-clamp-2 leading-relaxed flex-1">
                    {offer.bannerSubtitle}
                  </p>

                  {/* Buy/Get Highlight */}
                  <div className="relative bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20 rounded-2xl p-4 mb-6 overflow-hidden group-hover:border-primary/40 transition-colors duration-300">
                    <div className="absolute -right-4 -top-4 w-20 h-20 bg-primary/20 blur-xl rounded-full group-hover:bg-primary/30 transition-colors duration-300"></div>
                    <div className="flex items-center justify-between relative z-10">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mb-1">Buy</span>
                        <span className="text-3xl font-black text-white leading-none">{offer.buyQuantity}</span>
                      </div>
                      
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center mb-1 group-hover:bg-primary/30 group-hover:scale-110 transition-all duration-300">
                          <Gift className="text-primary" size={18} />
                        </div>
                      </div>
                      
                      <div className="flex flex-col text-right">
                        <span className="text-[10px] text-primary uppercase font-bold tracking-widest mb-1 group-hover:animate-pulse">Get Free</span>
                        <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary to-fuchsia-400 leading-none drop-shadow-[0_0_10px_rgba(171,85,247,0.3)]">{offer.getQuantity}</span>
                      </div>
                    </div>
                  </div>

                  {(() => {
                    const unlockedGift = unlockedGifts.find(g => g.offerId === offer.id);
                    const isJustClaimed = claimedStatus[offer.id];

                    if (isJustClaimed) {
                      return (
                        <button
                          disabled
                          className="w-full flex items-center justify-center gap-2 bg-green-500/20 text-green-400 py-3.5 rounded-xl text-sm font-black uppercase tracking-wider border border-green-500/30"
                        >
                          <CheckCircle2 size={16} />
                          Gift Added to Cart
                        </button>
                      );
                    }

                    if (unlockedGift) {
                      return (
                        <button
                          onClick={() => handleClaimClick(offer, unlockedGift)}
                          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white py-3.5 rounded-xl text-sm font-black uppercase tracking-wider transition-all duration-300 shadow-lg shadow-green-500/30 hover:shadow-[0_0_25px_rgba(16,185,129,0.6)]"
                        >
                          <Gift size={16} className="animate-bounce" />
                          Add Free Gift to Cart
                        </button>
                      );
                    }

                    return (
                      <Link
                        to="/shop"
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-white/10 to-white/5 hover:from-primary hover:to-fuchsia-600 border border-white/10 hover:border-transparent text-white py-3.5 rounded-xl text-sm font-black uppercase tracking-wider transition-all duration-300 shadow-lg hover:shadow-[0_0_25px_rgba(171,85,247,0.6)]"
                      >
                        Shop Now to Unlock
                        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                      </Link>
                    );
                  })()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
    </>
  );
}
