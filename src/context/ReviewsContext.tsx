/**
 * @deprecated This file is kept for backward compatibility.
 * The actual state management has moved to Zustand stores in src/stores/.
 */
export { useReviews } from '../stores/reviewsStore';
export type { Review } from '../stores/reviewsStore';

import type { ReactNode } from 'react';
export function ReviewsProvider({ children }: { children: ReactNode }) {
  return children;
}
