/**
 * @deprecated This file is kept for backward compatibility.
 * The actual state management has moved to Zustand stores in src/stores/.
 */
export { useWishlist } from '../stores/wishlistStore';
export type { WishlistItem } from '../stores/wishlistStore';

import type { ReactNode } from 'react';
export function WishlistProvider({ children }: { children: ReactNode }) {
  return children;
}
