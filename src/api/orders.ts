/**
 * Orders API Layer
 * 
 * Currently reads from local Zustand stores.
 * 🔌 To connect to a real back-end, replace the function bodies with fetch/axios calls.
 */

import { useOrdersStore, type Order } from '../stores/ordersStore';

// ─── Query Functions (GET) ───────────────────────────────

/** Fetch all orders */
export async function fetchOrders(): Promise<Order[]> {
  await new Promise((r) => setTimeout(r, 100));
  return useOrdersStore.getState().orders;
}

/** Fetch a single order by ID */
export async function fetchOrderById(id: string): Promise<Order | null> {
  await new Promise((r) => setTimeout(r, 50));
  return useOrdersStore.getState().getOrderById(id) ?? null;
}

// ─── Mutation Functions (POST/PUT) ────────────────────────

/** Submit a new order */
export async function submitOrder(order: Order): Promise<Order> {
  await new Promise((r) => setTimeout(r, 200)); // Simulate server processing
  useOrdersStore.getState().addOrder(order);
  return order;
}

/** Update an order (status change, assign courier, etc.) */
export async function updateOrder(id: string, updates: Partial<Order>): Promise<void> {
  await new Promise((r) => setTimeout(r, 100));
  useOrdersStore.getState().updateOrder(id, updates);
}

// ─── Query Keys ──────────────────────────────────────────
export const orderKeys = {
  all: ['orders'] as const,
  detail: (id: string) => ['orders', id] as const,
};
