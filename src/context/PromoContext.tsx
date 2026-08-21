/**
 * @deprecated This file is kept for backward compatibility.
 * The actual state management has moved to Zustand stores in src/stores/.
 */
export { usePromo } from '../stores/promoStore';
export type { PromoCode } from '../stores/promoStore';

import type { ReactNode } from 'react';
export function PromoProvider({ children }: { children: ReactNode }) {
  return children;
}
