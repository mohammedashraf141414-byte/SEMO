/**
 * Products API Layer
 * 
 * Currently reads from local Zustand stores.
 * 🔌 To connect to a real back-end, replace the function bodies with fetch/axios calls.
 *    The return types and function signatures should remain the same.
 * 
 * Example future change:
 *   // Before (local):
 *   return useProductsStore.getState().allProducts.filter(p => !p.isDeleted);
 *   
 *   // After (API):
 *   const res = await fetch('/api/products');
 *   return res.json();
 */

import { useProductsStore, type Product } from '../stores/productsStore';

// ─── Query Functions (GET) ───────────────────────────────

/** Fetch all active (non-deleted) products */
export async function fetchProducts(): Promise<Product[]> {
  // Simulate network delay for realistic loading states
  await new Promise((r) => setTimeout(r, 100));
  return useProductsStore.getState().allProducts.filter((p) => !p.isDeleted);
}

/** Fetch a single product by ID */
export async function fetchProductById(id: string): Promise<Product | null> {
  await new Promise((r) => setTimeout(r, 50));
  const product = useProductsStore.getState().allProducts.find((p) => p.id === id);
  return product ?? null;
}

/** Fetch deleted (trashed) products */
export async function fetchDeletedProducts(): Promise<Product[]> {
  await new Promise((r) => setTimeout(r, 50));
  return useProductsStore.getState().allProducts.filter((p) => p.isDeleted);
}

// ─── Mutation Functions (POST/PUT/DELETE) ─────────────────

/** Add a new product */
export async function createProduct(product: Product): Promise<Product> {
  await new Promise((r) => setTimeout(r, 100));
  useProductsStore.getState().addProduct(product);
  return product;
}

/** Update an existing product */
export async function updateProduct(id: string, updates: Partial<Product>): Promise<void> {
  await new Promise((r) => setTimeout(r, 100));
  useProductsStore.getState().updateProduct(id, updates);
}

/** Soft-delete a product */
export async function deleteProduct(id: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 100));
  useProductsStore.getState().deleteProduct(id);
}

/** Restore a soft-deleted product */
export async function restoreProduct(id: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 100));
  useProductsStore.getState().restoreProduct(id);
}

/** Permanently delete a product */
export async function permanentDeleteProduct(id: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 100));
  useProductsStore.getState().permanentDeleteProduct(id);
}

// ─── Query Keys ──────────────────────────────────────────
/** Centralized query keys for cache invalidation */
export const productKeys = {
  all: ['products'] as const,
  detail: (id: string) => ['products', id] as const,
  deleted: ['products', 'deleted'] as const,
};
