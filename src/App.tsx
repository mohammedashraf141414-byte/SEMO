import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cn } from './utils/cn';
import Navbar from './components/Navbar';
import CartSidebar from './components/CartSidebar';
import Footer from './components/Footer';
import SocialSidebar from './components/SocialSidebar';
import ScrollToTop from './components/ScrollToTop';
// We will create these pages next
import Home from './pages/Home';
import { AnimatePresence } from 'framer-motion';
import ProductDetails from './pages/ProductDetails';
import Checkout from './pages/Checkout';
import { useSettings } from './context/SettingsContext';
import PageTransition from './components/PageTransition';
// import IntroScreen from './components/IntroScreen';

import CategoryPage from './pages/CategoryPage';
import Shop from './pages/Shop';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';

// Information pages
import FAQ from './pages/FAQ';
import Shipping from './pages/Shipping';
import Returns from './pages/Returns';
import SizeGuide from './pages/SizeGuide';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';

function App() {
  const { i18n } = useTranslation();
  const { pathname } = useLocation();
  const { settings } = useSettings();
  const isAdminRoute = pathname.startsWith('/admin');

  // Handle RTL/LTR direction based on language
  useEffect(() => {
    const dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  if (settings.maintenanceMode && !isAdminRoute) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-white p-6 text-center">
        <h1 className="text-4xl font-bold font-mono tracking-widest uppercase mb-4 text-primary">{settings.storeName}</h1>
        <h2 className="text-2xl font-semibold mb-2">We'll be back soon!</h2>
        <p className="text-gray-400 max-w-md">Our store is currently undergoing scheduled maintenance. Please check back later.</p>
      </div>
    );
  }

  return (
    <div className={cn(
      "min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground flex flex-col",
      i18n.language === 'ar' ? 'font-arabic' : 'font-sora'
    )}>
      {/* <IntroScreen /> */}
      <ScrollToTop />
      {!isAdminRoute && (
        <>
          <Navbar />
          <CartSidebar />
          <SocialSidebar />
        </>
      )}
      <main className={!isAdminRoute ? "flex-1 flex flex-col relative" : "flex flex-col relative"}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<PageTransition><Shop /></PageTransition>} />
            <Route path="/product/:id" element={<PageTransition><ProductDetails /></PageTransition>} />
            <Route path="/checkout" element={<ProtectedRoute><PageTransition><Checkout /></PageTransition></ProtectedRoute>} />
            <Route path="/sign-in/*" element={<PageTransition><SignInPage /></PageTransition>} />
            <Route path="/sign-up/*" element={<PageTransition><SignUpPage /></PageTransition>} />
            <Route path="/dashboard" element={<ProtectedRoute><PageTransition><Dashboard /></PageTransition></ProtectedRoute>} />
            <Route path="/new" element={<PageTransition><CategoryPage type="new" titleKey="sections.new_arrivals" /></PageTransition>} />
            <Route path="/best" element={<PageTransition><CategoryPage type="best" titleKey="sections.best_sellers" /></PageTransition>} />
            <Route path="/sale" element={<PageTransition><CategoryPage type="sale" titleKey="footer.sale" /></PageTransition>} />
            <Route path="/faq" element={<PageTransition><FAQ /></PageTransition>} />
            <Route path="/shipping" element={<PageTransition><Shipping /></PageTransition>} />
            <Route path="/returns" element={<PageTransition><Returns /></PageTransition>} />
            <Route path="/size-guide" element={<PageTransition><SizeGuide /></PageTransition>} />
            <Route path="/terms" element={<PageTransition><Terms /></PageTransition>} />
            <Route path="/privacy" element={<PageTransition><Privacy /></PageTransition>} />
            <Route path="/admin" element={<PageTransition><AdminDashboard /></PageTransition>} />
          </Routes>
        </AnimatePresence>
      </main>
      {!isAdminRoute && <Footer />}
    </div>
  );
}

export default App;
