/**
 * Shipping API Layer
 * 
 * Currently reads from local Zustand stores.
 * 🔌 To connect to a real back-end, replace the function bodies with fetch/axios calls.
 */

import { useShippingStore, type Courier, type ShippingZone } from '../stores/shippingStore';

// ─── Query Functions ─────────────────────────────────────

export async function fetchCouriers(): Promise<Courier[]> {
  await new Promise((r) => setTimeout(r, 50));
  return useShippingStore.getState().couriers;
}

export async function fetchShippingZones(): Promise<ShippingZone[]> {
  await new Promise((r) => setTimeout(r, 50));
  return useShippingStore.getState().zones;
}

export async function getShippingRate(governorate: string, type: 'standard' | 'fast'): Promise<number> {
  await new Promise((r) => setTimeout(r, 30));
  return useShippingStore.getState().getShippingRate(governorate, type);
}

// ─── Mutation Functions ──────────────────────────────────

export async function addCourier(courier: Omit<Courier, 'id'>): Promise<void> {
  await new Promise((r) => setTimeout(r, 100));
  useShippingStore.getState().addCourier(courier);
}

export async function updateCourier(id: string, updates: Partial<Courier>): Promise<void> {
  await new Promise((r) => setTimeout(r, 100));
  useShippingStore.getState().updateCourier(id, updates);
}

export async function deleteCourier(id: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 100));
  useShippingStore.getState().deleteCourier(id);
}

export async function addShippingZone(zone: Omit<ShippingZone, 'id'>): Promise<void> {
  await new Promise((r) => setTimeout(r, 100));
  useShippingStore.getState().addZone(zone);
}

export async function updateShippingZone(id: string, updates: Partial<ShippingZone>): Promise<void> {
  await new Promise((r) => setTimeout(r, 100));
  useShippingStore.getState().updateZone(id, updates);
}

// ─── Query Keys ──────────────────────────────────────────
export const shippingKeys = {
  couriers: ['shipping', 'couriers'] as const,
  zones: ['shipping', 'zones'] as const,
};
