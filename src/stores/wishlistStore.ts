import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

// ─── Types ───────────────────────────────────────────────
export interface WishlistItem {
  id: string;
  name: string;
  brand: string;
  price: number;
  image: string;
}

interface WishlistState {
  wishlistItems: WishlistItem[];
}

interface WishlistActions {
  addToWishlist: (item: WishlistItem) => void;
  removeFromWishlist: (id: string) => void;
  isInWishlist: (id: string) => boolean;
}

// ─── Helpers ─────────────────────────────────────────────
const STORAGE_KEY = 'semo_wishlist';

const loadWishlist = (): WishlistItem[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const persistWishlist = (items: WishlistItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.warn('Could not save wishlist to localStorage:', e);
  }
};

// ─── Store ───────────────────────────────────────────────
export const useWishlistStore = create<WishlistState & WishlistActions>()(
  subscribeWithSelector((set, get) => ({
    wishlistItems: loadWishlist(),

    addToWishlist: (item) => {
      set((state) => {
        if (state.wishlistItems.some((i) => i.id === item.id)) return state;
        return { wishlistItems: [...state.wishlistItems, item] };
      });
    },

    removeFromWishlist: (id) => {
      set((state) => ({
        wishlistItems: state.wishlistItems.filter((item) => item.id !== id),
      }));
    },

    isInWishlist: (id) => {
      return get().wishlistItems.some((item) => item.id === id);
    },
  }))
);

// ─── Auto-persist ────────────────────────────────────────
useWishlistStore.subscribe(
  (state) => state.wishlistItems,
  (items) => persistWishlist(items)
);

// ─── Backward-compatible hook ────────────────────────────
export function useWishlist() {
  const wishlistItems = useWishlistStore((s) => s.wishlistItems);
  const addToWishlist = useWishlistStore((s) => s.addToWishlist);
  const removeFromWishlist = useWishlistStore((s) => s.removeFromWishlist);
  const isInWishlist = useWishlistStore((s) => s.isInWishlist);

  return { wishlistItems, addToWishlist, removeFromWishlist, isInWishlist };
}
