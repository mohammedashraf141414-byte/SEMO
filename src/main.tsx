import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import { ClerkProvider } from '@clerk/clerk-react';
import { dark } from '@clerk/themes';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './api/queryClient';
import App from './App.tsx';
import { ThemeProvider } from './contexts/ThemeContext.tsx';
import GlobalErrorBoundary from './components/GlobalErrorBoundary.tsx';
import './index.css';
import './i18n'; // Import i18n configuration

// Initialize Zustand stores (side-effect imports to ensure stores are created)
import './stores/cartStore';
import './stores/wishlistStore';
import './stores/productsStore';
import './stores/ordersStore';
import './stores/financeStore';
import './stores/shippingStore';
import './stores/notificationsStore';
import './stores/offersStore';
import './stores/promoStore';
import './stores/reviewsStore';
import './stores/settingsStore';

// Import publishable key
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Publishable Key");
}

function ClerkWithRoutes() {
  const navigate = useNavigate();
  return (
    <ClerkProvider
      publishableKey={PUBLISHABLE_KEY}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
      appearance={{
        baseTheme: dark,
        variables: { colorPrimary: '#ab55f7' }
      }}
    >
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GlobalErrorBoundary>
      <BrowserRouter>
        <ClerkWithRoutes />
      </BrowserRouter>
    </GlobalErrorBoundary>
  </StrictMode>,
);
