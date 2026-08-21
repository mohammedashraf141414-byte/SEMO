/**
 * @deprecated This file is kept for backward compatibility.
 * The actual state management has moved to Zustand stores in src/stores/.
 */
export { useShipping } from '../stores/shippingStore';
export type { Courier, ShippingZone } from '../stores/shippingStore';

import type { ReactNode } from 'react';
export function ShippingProvider({ children }: { children: ReactNode }) {
  return children;
}
