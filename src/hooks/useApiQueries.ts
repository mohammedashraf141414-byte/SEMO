/**
 * React Query Hooks
 * 
 * Ready-to-use hooks that wrap the API layer with React Query.
 * These provide automatic loading states, error handling, caching, and refetching.
 * 
 * Usage:
 *   const { data: products, isLoading, error } = useProductsQuery();
 *   const { mutate: createProduct, isPending } = useCreateProductMutation();
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchProducts,
  fetchProductById,
  fetchDeletedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  restoreProduct,
  permanentDeleteProduct,
  productKeys,
} from '../api/products';
import {
  fetchOrders,
  fetchOrderById,
  submitOrder,
  updateOrder,
  orderKeys,
} from '../api/orders';
import {
  fetchReviews,
  fetchReviewsForProduct,
  submitReview,
  approveReview,
  deleteReview,
  reviewKeys,
} from '../api/reviews';
import type { Product } from '../stores/productsStore';
import type { Order } from '../stores/ordersStore';
import type { Review } from '../stores/reviewsStore';

// ═══════════════════════════════════════════════════════════
// PRODUCTS
// ═══════════════════════════════════════════════════════════

/** Fetch all active products */
export function useProductsQuery() {
  return useQuery({
    queryKey: productKeys.all,
    queryFn: fetchProducts,
  });
}

/** Fetch a single product */
export function useProductQuery(id: string) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => fetchProductById(id),
    enabled: !!id,
  });
}

/** Fetch trashed products */
export function useDeletedProductsQuery() {
  return useQuery({
    queryKey: productKeys.deleted,
    queryFn: fetchDeletedProducts,
  });
}

/** Create a product */
export function useCreateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (product: Product) => createProduct(product),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.all });
    },
  });
}

/** Update a product */
export function useUpdateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Product> }) =>
      updateProduct(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.all });
    },
  });
}

/** Delete a product (soft) */
export function useDeleteProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.invalidateQueries({ queryKey: productKeys.deleted });
    },
  });
}

/** Restore a deleted product */
export function useRestoreProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => restoreProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.invalidateQueries({ queryKey: productKeys.deleted });
    },
  });
}

/** Permanently delete a product */
export function usePermanentDeleteProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => permanentDeleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.deleted });
    },
  });
}

// ═══════════════════════════════════════════════════════════
// ORDERS
// ═══════════════════════════════════════════════════════════

/** Fetch all orders */
export function useOrdersQuery() {
  return useQuery({
    queryKey: orderKeys.all,
    queryFn: fetchOrders,
  });
}

/** Fetch a single order */
export function useOrderQuery(id: string) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => fetchOrderById(id),
    enabled: !!id,
  });
}

/** Submit a new order */
export function useSubmitOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (order: Order) => submitOrder(order),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}

/** Update an order */
export function useUpdateOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Order> }) =>
      updateOrder(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}

// ═══════════════════════════════════════════════════════════
// REVIEWS
// ═══════════════════════════════════════════════════════════

/** Fetch all reviews */
export function useReviewsQuery() {
  return useQuery({
    queryKey: reviewKeys.all,
    queryFn: fetchReviews,
  });
}

/** Fetch reviews for a specific product */
export function useProductReviewsQuery(productId: string) {
  return useQuery({
    queryKey: reviewKeys.forProduct(productId),
    queryFn: () => fetchReviewsForProduct(productId),
    enabled: !!productId,
  });
}

/** Submit a review */
export function useSubmitReviewMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (review: Omit<Review, 'id' | 'date' | 'status'>) => submitReview(review),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}

/** Approve a review */
export function useApproveReviewMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => approveReview(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}

/** Delete a review */
export function useDeleteReviewMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteReview(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}
