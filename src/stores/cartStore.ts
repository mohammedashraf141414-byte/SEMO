import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

// ─── Types ───────────────────────────────────────────────
export interface CartItem {
  id: string; // unique cart item id (product id + size + color)
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  brand: string;
  size?: string;
  color?: string;
}

interface CartState {
  items: CartItem[];
  isCartOpen: boolean;
}

interface CartActions {
  addToCart: (item: Omit<CartItem, 'quantity' | 'id'>) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  setIsCartOpen: (isOpen: boolean) => void;
}

// ─── Helpers ─────────────────────────────────────────────
const STORAGE_KEY = 'semo_cart';

const loadCart = (): CartItem[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const persistCart = (items: CartItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.warn('Could not save cart to localStorage:', e);
  }
};

// ─── Store ───────────────────────────────────────────────
export const useCartStore = create<CartState & CartActions>()(
  subscribeWithSelector((set, get) => ({
    items: loadCart(),
    isCartOpen: false,

    addToCart: (item) => {
      const cartItemId = `${item.productId}-${item.size || 'default'}-${item.color || 'default'}`;
      set((state) => {
        const existing = state.items.find((i) => i.id === cartItemId);
        if (existing) {
          return {
            items: state.items.map((i) =>
              i.id === cartItemId ? { ...i, quantity: i.quantity + 1 } : i
            ),
            isCartOpen: true,
          };
        }
        return {
          items: [...state.items, { ...item, id: cartItemId, quantity: 1 }],
          isCartOpen: true,
        };
      });
    },

    removeFromCart: (id) => {
      set((state) => ({
        items: state.items.filter((i) => i.id !== id),
      }));
    },

    updateQuantity: (id, quantity) => {
      if (quantity <= 0) {
        get().removeFromCart(id);
        return;
      }
      set((state) => ({
        items: state.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
      }));
    },

    clearCart: () => set({ items: [] }),

    setIsCartOpen: (isOpen) => set({ isCartOpen: isOpen }),
  }))
);

// ─── Derived selectors (no re-render unless the value actually changes) ───
export const useCartTotal = () =>
  useCartStore((s) => s.items.reduce((total, item) => total + item.price * item.quantity, 0));

export const useItemCount = () =>
  useCartStore((s) => s.items.reduce((count, item) => count + item.quantity, 0));

// ─── Auto-persist on every state change ──────────────────
useCartStore.subscribe(
  (state) => state.items,
  (items) => persistCart(items)
);

// ─── Backward-compatible hook (same API as old Context) ──
export function useCart() {
  const items = useCartStore((s) => s.items);
  const isCartOpen = useCartStore((s) => s.isCartOpen);
  const addToCart = useCartStore((s) => s.addToCart);
  const removeFromCart = useCartStore((s) => s.removeFromCart);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const clearCart = useCartStore((s) => s.clearCart);
  const setIsCartOpen = useCartStore((s) => s.setIsCartOpen);

  const cartTotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);

  return {
    items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartTotal,
    itemCount,
    isCartOpen,
    setIsCartOpen,
  };
}
