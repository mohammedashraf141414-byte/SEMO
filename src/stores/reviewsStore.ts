import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

// ─── Types ───────────────────────────────────────────────
export interface Review {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  date: string;
  status: 'pending' | 'approved';
}

interface ReviewsState {
  reviews: Review[];
}

interface ReviewsActions {
  addReview: (review: Omit<Review, 'id' | 'date' | 'status'>) => void;
  deleteReview: (id: string) => void;
  approveReview: (id: string) => void;
  getReviewsForProduct: (productId: string) => Review[];
}

// ─── Helpers ─────────────────────────────────────────────
const STORAGE_KEY = 'semo_reviews';

const loadReviews = (): Review[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error('Failed to parse reviews from localStorage', e);
    return [];
  }
};

const persistReviews = (reviews: Review[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  } catch (e) {
    console.warn('Could not save reviews to localStorage:', e);
  }
};

// ─── Store ───────────────────────────────────────────────
export const useReviewsStore = create<ReviewsState & ReviewsActions>()(
  subscribeWithSelector((set, get) => ({
    reviews: loadReviews(),

    addReview: (reviewData) => {
      const newReview: Review = {
        ...reviewData,
        id: Date.now().toString(),
        date: new Date().toISOString(),
        status: 'pending',
      };
      set((state) => ({ reviews: [newReview, ...state.reviews] }));
    },

    deleteReview: (id) => {
      set((state) => ({ reviews: state.reviews.filter((r) => r.id !== id) }));
    },

    approveReview: (id) => {
      set((state) => ({
        reviews: state.reviews.map((r) =>
          r.id === id ? { ...r, status: 'approved' as const } : r
        ),
      }));
    },

    getReviewsForProduct: (productId) => {
      return get().reviews.filter((r) => r.productId === productId);
    },
  }))
);

// ─── Auto-persist ────────────────────────────────────────
useReviewsStore.subscribe(
  (state) => state.reviews,
  (reviews) => persistReviews(reviews)
);

// ─── Backward-compatible hook ────────────────────────────
export function useReviews() {
  const reviews = useReviewsStore((s) => s.reviews);
  const addReview = useReviewsStore((s) => s.addReview);
  const deleteReview = useReviewsStore((s) => s.deleteReview);
  const approveReview = useReviewsStore((s) => s.approveReview);
  const getReviewsForProduct = useReviewsStore((s) => s.getReviewsForProduct);

  return { reviews, addReview, deleteReview, approveReview, getReviewsForProduct };
}
