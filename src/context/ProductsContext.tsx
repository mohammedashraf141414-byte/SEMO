/**
 * @deprecated This file is kept for backward compatibility.
 * The actual state management has moved to Zustand stores in src/stores/.
 */
export { useProducts, getTotalStock, getVariantStock, getColorImages, getAllUniqueSizes } from '../stores/productsStore';
export type { Product, ColorVariant, ColorSizeStock } from '../stores/productsStore';

import type { ReactNode } from 'react';
export function ProductsProvider({ children }: { children: ReactNode }) {
  return children;
}
