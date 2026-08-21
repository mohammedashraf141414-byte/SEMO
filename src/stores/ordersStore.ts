import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { useFinanceStore } from './financeStore';

// ─── Types ───────────────────────────────────────────────
export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Returned' | 'Cancelled';

export interface OrderItem {
  id: string;
  name: string;
  brand: string;
  price: number;
  cost?: number;
  image: string;
  quantity: number;
  size?: string;
  color?: string;
}

export interface Order {
  id: string;
  date: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
  shippingFee?: number;
  customerName?: string;
  customerPhone?: string;
  shippingAddress: string;
  shippingMethod: string;
  paymentMethod: string;
  paymentScreenshot?: string;
  discountPercentage?: number;
  promoCodeApplied?: string;
  discountAmount?: number;
  originalTotal?: number;
  estimatedDelivery?: string;
  orderNotes?: string;
  locationLink?: string;
  courierId?: string;
  trackingNumber?: string;
}

interface OrdersState {
  orders: Order[];
}

interface OrdersActions {
  addOrder: (order: Order) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  getOrderById: (id: string) => Order | undefined;
}

// ─── Helpers ─────────────────────────────────────────────
const STORAGE_KEY = 'semo_orders';

const loadOrders = (): Order[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const persistOrders = (orders: Order[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  } catch (e) {
    console.warn('Could not save orders to localStorage. Attempting to free space by removing older screenshots...', e);
    // Gracefully degrade by stripping paymentScreenshot from oldest orders first
    let modifiedOrders = [...orders];
    for (let i = modifiedOrders.length - 1; i >= 0; i--) {
      if (modifiedOrders[i].paymentScreenshot) {
        modifiedOrders[i] = { ...modifiedOrders[i], paymentScreenshot: undefined };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(modifiedOrders));
          console.log(`Successfully saved after stripping screenshot from order ${modifiedOrders[i].id}`);
          break; // Saved successfully!
        } catch (e2) {
          // Still exceeds quota, continue to next oldest order
          continue;
        }
      }
    }
  }
};

// ─── Store ───────────────────────────────────────────────
export const useOrdersStore = create<OrdersState & OrdersActions>()(
  subscribeWithSelector((set, get) => ({
    orders: loadOrders(),

    addOrder: (order) => {
      set((state) => ({ orders: [order, ...state.orders] }));

      // Financial Entry Generation
      const addJournalEntry = useFinanceStore.getState().addJournalEntry;

      let totalCogs = 0;
      let subtotal = 0;
      order.items.forEach((item) => {
        totalCogs += (item.cost || item.price * 0.5) * item.quantity;
        subtotal += item.price * item.quantity;
      });

      const discountAmount = order.discountAmount || 0;
      const shippingFee = order.shippingFee || 0;
      const netRevenue = subtotal - discountAmount;
      const isPaid = order.paymentMethod !== 'cash';

      const lines = [];
      if (isPaid) {
        lines.push({ accountId: '1010', debit: order.total, credit: 0 });
      } else {
        const codAmount = order.total - shippingFee;
        if (codAmount > 0) {
          lines.push({ accountId: '1100', debit: codAmount, credit: 0 });
        }
        if (shippingFee > 0) {
          lines.push({ accountId: '1010', debit: shippingFee, credit: 0 });
        }
      }

      lines.push({ accountId: '4000', debit: 0, credit: netRevenue });

      if (shippingFee > 0) {
        lines.push({ accountId: '4100', debit: 0, credit: shippingFee });
      }

      lines.push(
        { accountId: '5000', debit: totalCogs, credit: 0 },
        { accountId: '1200', debit: 0, credit: totalCogs }
      );

      addJournalEntry({
        description: `Sale - Order #${order.id.substring(0, 8)}`,
        referenceId: order.id,
        lines,
      });
    },

    updateOrder: (id, updates) => {
      const addJournalEntry = useFinanceStore.getState().addJournalEntry;

      set((state) => {
        const order = state.orders.find((o) => o.id === id);
        if (
          order &&
          updates.status === 'Delivered' &&
          order.status !== 'Delivered' &&
          order.paymentMethod === 'cash'
        ) {
          const assetAccount = order.courierId ? '1020' : '1000';
          const collectedAmount = order.total - (order.shippingFee || 0);

          if (collectedAmount > 0) {
            addJournalEntry({
              description: `Payment Received - Order #${order.id.substring(0, 8)}`,
              referenceId: order.id,
              lines: [
                { accountId: assetAccount, debit: collectedAmount, credit: 0 },
                { accountId: '1100', debit: 0, credit: collectedAmount },
              ],
            });
          }
        }
        return {
          orders: state.orders.map((o) => (o.id === id ? { ...o, ...updates } : o)),
        };
      });
    },

    getOrderById: (id) => {
      return get().orders.find((order) => order.id === id);
    },
  }))
);

// ─── Auto-persist ────────────────────────────────────────
useOrdersStore.subscribe(
  (state) => state.orders,
  (orders) => persistOrders(orders)
);

// ─── Backward-compatible hook ────────────────────────────
export function useOrders() {
  const orders = useOrdersStore((s) => s.orders);
  const addOrder = useOrdersStore((s) => s.addOrder);
  const updateOrder = useOrdersStore((s) => s.updateOrder);
  const getOrderById = useOrdersStore((s) => s.getOrderById);

  return { orders, addOrder, updateOrder, getOrderById };
}
