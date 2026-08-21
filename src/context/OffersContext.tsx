/**
 * @deprecated This file is kept for backward compatibility.
 * The actual state management has moved to Zustand stores in src/stores/.
 */
export { useOffers } from '../stores/offersStore';
export type { OfferRule } from '../stores/offersStore';

import type { ReactNode } from 'react';
export function OffersProvider({ children }: { children: ReactNode }) {
  return children;
}
