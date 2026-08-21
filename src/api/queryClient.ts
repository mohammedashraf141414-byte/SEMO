import { QueryClient } from '@tanstack/react-query';

/**
 * Global QueryClient instance.
 * 
 * Configuration is optimized for an e-commerce store:
 * - staleTime: 5 minutes — data is considered fresh for 5 mins (reduces unnecessary refetches)
 * - gcTime: 30 minutes — unused cached data stays in memory for 30 mins
 * - retry: 1 — retry failed requests once before showing an error
 * - refetchOnWindowFocus: false — don't refetch when the user tabs back (saves bandwidth)
 * 
 * 🔌 When you connect a real back-end, you may want to:
 * - Decrease staleTime for critical data (e.g., stock levels)
 * - Enable refetchOnWindowFocus for dashboards
 * - Increase retry count for unreliable networks
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,       // 5 minutes
      gcTime: 30 * 60 * 1000,          // 30 minutes  
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0, // Don't retry mutations (could cause duplicate orders, etc.)
    },
  },
});
