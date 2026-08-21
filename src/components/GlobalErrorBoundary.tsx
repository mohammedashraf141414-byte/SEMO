import { ErrorBoundary } from 'react-error-boundary';
import ErrorFallback from './ErrorFallback';
import type { ReactNode } from 'react';

interface GlobalErrorBoundaryProps {
  children: ReactNode;
}

/**
 * Global Error Boundary that wraps the entire application.
 * Catches any unhandled React rendering errors and shows a
 * user-friendly fallback UI instead of a blank white screen.
 *
 * Also logs errors for future integration with error tracking services
 * (e.g., Sentry, LogRocket) when the back-end is ready.
 */
export default function GlobalErrorBoundary({ children }: GlobalErrorBoundaryProps) {
  const handleError = (error: Error, info: { componentStack?: string | null }) => {
    // 🔌 Future: Send to error tracking service (Sentry, LogRocket, etc.)
    console.error('[SEMO Error Boundary]', {
      error: error.message,
      stack: error.stack,
      componentStack: info.componentStack,
      timestamp: new Date().toISOString(),
    });
  };

  const handleReset = () => {
    // Clear any cached state that might be causing the error
    // Navigate to home page for a fresh start
    window.location.href = '/';
  };

  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onError={handleError}
      onReset={handleReset}
    >
      {children}
    </ErrorBoundary>
  );
}
