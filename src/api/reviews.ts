/**
 * Reviews API Layer
 */

import { useReviewsStore, type Review } from '../stores/reviewsStore';

export async function fetchReviews(): Promise<Review[]> {
  await new Promise((r) => setTimeout(r, 50));
  return useReviewsStore.getState().reviews;
}

export async function fetchReviewsForProduct(productId: string): Promise<Review[]> {
  await new Promise((r) => setTimeout(r, 50));
  return useReviewsStore.getState().getReviewsForProduct(productId);
}

export async function submitReview(review: Omit<Review, 'id' | 'date' | 'status'>): Promise<void> {
  await new Promise((r) => setTimeout(r, 150));
  useReviewsStore.getState().addReview(review);
}

export async function approveReview(id: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 100));
  useReviewsStore.getState().approveReview(id);
}

export async function deleteReview(id: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 100));
  useReviewsStore.getState().deleteReview(id);
}

export const reviewKeys = {
  all: ['reviews'] as const,
  forProduct: (productId: string) => ['reviews', productId] as const,
};
