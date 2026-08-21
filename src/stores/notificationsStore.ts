import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { useOrdersStore } from './ordersStore';

// ─── Types ───────────────────────────────────────────────
export interface Notification {
  id: string;
  type: 'order' | 'review' | 'system';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  referenceId?: string;
}

interface NotificationsState {
  notifications: Notification[];
  _prevOrderCount: number;
}

interface NotificationsActions {
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  _addNotifications: (notifs: Notification[]) => void;
}

// ─── Helpers ─────────────────────────────────────────────
const STORAGE_KEY = 'semo_notifications';

const loadNotifications = (): Notification[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const persistNotifications = (notifications: Notification[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  } catch (e) {
    console.warn('Could not save notifications to localStorage:', e);
  }
};

// ─── Store ───────────────────────────────────────────────
export const useNotificationsStore = create<NotificationsState & NotificationsActions>()(
  subscribeWithSelector((set) => ({
    notifications: loadNotifications(),
    _prevOrderCount: useOrdersStore.getState().orders.length,

    markAsRead: (id) => {
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, isRead: true } : n
        ),
      }));
    },

    markAllAsRead: () => {
      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
      }));
    },

    clearAll: () => set({ notifications: [] }),

    _addNotifications: (notifs) => {
      set((state) => ({
        notifications: [...notifs, ...state.notifications],
      }));
    },
  }))
);

// ─── Watch for new orders (cross-store subscription) ─────
useOrdersStore.subscribe(
  (state) => state.orders,
  (orders) => {
    const store = useNotificationsStore.getState();
    const prevCount = store._prevOrderCount;

    if (orders.length > prevCount) {
      const newOrders = orders.slice(0, orders.length - prevCount);
      const newNotifications: Notification[] = newOrders.map((order) => ({
        id: `notif-${order.id}-${Date.now()}`,
        type: 'order' as const,
        title: 'New Order Received',
        message: `Order #${order.id.substring(0, 8)} from ${order.customerName || 'Customer'} — $${order.total.toFixed(2)}`,
        timestamp: new Date().toISOString(),
        isRead: false,
        referenceId: order.id,
      }));
      store._addNotifications(newNotifications);
    }

    // Update the tracked count
    useNotificationsStore.setState({ _prevOrderCount: orders.length });
  }
);

// ─── Auto-persist ────────────────────────────────────────
useNotificationsStore.subscribe(
  (state) => state.notifications,
  (notifications) => persistNotifications(notifications)
);

// ─── Derived selectors ───────────────────────────────────
export const useUnreadCount = () =>
  useNotificationsStore((s) => s.notifications.filter((n) => !n.isRead).length);

// ─── Backward-compatible hook ────────────────────────────
export function useNotifications() {
  const notifications = useNotificationsStore((s) => s.notifications);
  const markAsRead = useNotificationsStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationsStore((s) => s.markAllAsRead);
  const clearAll = useNotificationsStore((s) => s.clearAll);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return { notifications, unreadCount, markAsRead, markAllAsRead, clearAll };
}
