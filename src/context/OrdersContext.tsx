/**
 * @deprecated This file is kept for backward compatibility.
 * The actual state management has moved to Zustand stores in src/stores/.
 */
export { useOrders } from '../stores/ordersStore';
export type { Order, OrderItem, OrderStatus } from '../stores/ordersStore';

import type { ReactNode } from 'react';
export function OrdersProvider({ children }: { children: ReactNode }) {
  return children;
}
