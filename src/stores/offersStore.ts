import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

// ─── Types ───────────────────────────────────────────────
export interface OfferRule {
  id: string;
  title: string;
  description: string;
  isActive: boolean;
  bannerTitle: string;
  bannerSubtitle: string;
  bannerImage: string;
  buyQuantity: number;
  conditionBrand: string | 'all';
  getQuantity: number;
  rewardProductId: string | 'same_as_cart';
}

interface OffersState {
  offers: OfferRule[];
  claimedGifts: Record<string, number>;
}

interface OffersActions {
  addOffer: (offer: OfferRule) => void;
  updateOffer: (id: string, updates: Partial<OfferRule>) => void;
  deleteOffer: (id: string) => void;
  claimGift: (offerId: string) => void;
}

// ─── Helpers ─────────────────────────────────────────────
const loadOffers = (): OfferRule[] => {
  try {
    const saved = localStorage.getItem('semo_offers');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const loadClaimedGifts = (): Record<string, number> => {
  try {
    const saved = localStorage.getItem('semo_claimed_gifts');
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};

// ─── Store ───────────────────────────────────────────────
export const useOffersStore = create<OffersState & OffersActions>()(
  subscribeWithSelector((set) => ({
    offers: loadOffers(),
    claimedGifts: loadClaimedGifts(),

    addOffer: (offer) => {
      set((state) => ({ offers: [...state.offers, offer] }));
    },

    updateOffer: (id, updates) => {
      set((state) => ({
        offers: state.offers.map((o) => (o.id === id ? { ...o, ...updates } : o)),
      }));
    },

    deleteOffer: (id) => {
      set((state) => ({ offers: state.offers.filter((o) => o.id !== id) }));
    },

    claimGift: (offerId) => {
      set((state) => ({
        claimedGifts: {
          ...state.claimedGifts,
          [offerId]: (state.claimedGifts[offerId] || 0) + 1,
        },
      }));
    },
  }))
);

// ─── Auto-persist ────────────────────────────────────────
useOffersStore.subscribe(
  (state) => state.offers,
  (offers) => {
    try { localStorage.setItem('semo_offers', JSON.stringify(offers)); } catch (e) { console.warn('Could not save offers:', e); }
  }
);

useOffersStore.subscribe(
  (state) => state.claimedGifts,
  (claimedGifts) => {
    try { localStorage.setItem('semo_claimed_gifts', JSON.stringify(claimedGifts)); } catch (e) { console.warn('Could not save claimed gifts:', e); }
  }
);

// ─── Backward-compatible hook ────────────────────────────
export function useOffers() {
  const offers = useOffersStore((s) => s.offers);
  const claimedGifts = useOffersStore((s) => s.claimedGifts);
  const addOffer = useOffersStore((s) => s.addOffer);
  const updateOffer = useOffersStore((s) => s.updateOffer);
  const deleteOffer = useOffersStore((s) => s.deleteOffer);
  const claimGift = useOffersStore((s) => s.claimGift);

  return { offers, claimedGifts, addOffer, updateOffer, deleteOffer, claimGift };
}
