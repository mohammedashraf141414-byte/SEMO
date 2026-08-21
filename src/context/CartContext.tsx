/**
 * @deprecated This file is kept for backward compatibility.
 * The actual state management has moved to Zustand stores in src/stores/.
 * All imports from this file are re-exported from the Zustand store.
 */
export { useCart } from '../stores/cartStore';
export type { CartItem } from '../stores/cartStore';

// Re-export CartProvider as a no-op wrapper for backward compatibility in main.tsx
// Since Zustand stores don't need providers, this just renders children.
import type { ReactNode } from 'react';
export function CartProvider({ children }: { children: ReactNode }) {
  return children;
}
