import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User, ShoppingBag, Truck, Globe2, RefreshCw } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { motion } from 'framer-motion';
import { SignedIn, SignedOut, useUser } from '@clerk/clerk-react';
import SearchBar from './SearchBar';

export default function Navbar() {
  const { t } = useTranslation();
  const { itemCount, setIsCartOpen } = useCart();
  const { user } = useUser();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState('hero');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      if (location.pathname === '/') {
        const sections = ['hero', 'brands', 'new', 'best', 'about', 'contact'];
        let current = 'hero';
        for (const section of sections) {
          const element = document.getElementById(section);
          if (element) {
            const rect = element.getBoundingClientRect();
            if (rect.top <= window.innerHeight / 2.5) {
              current = section;
            }
          }
        }
        setActiveHash(current);
      }
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);



  const navLinks = [
    { name: t('nav.home'), path: '/#hero' },
    { name: t('nav.brands'), path: '/#brands' },
    { name: t('nav.new_arrivals'), path: '/#new' },
    { name: t('nav.best_sellers'), path: '/#best' },
    { name: t('nav.about_us'), path: '/#about' },
    { name: t('nav.contact'), path: '/#contact' },
  ];

  return (
    <header className="fixed top-0 w-full z-50 transition-all duration-300">
      {/* Top Mini Bar */}
      <div className={`hidden md:flex items-center justify-between px-12 py-2 border-b text-[10px] uppercase tracking-widest transition-colors duration-300 ${isScrolled ? 'bg-white/80 dark:bg-black/80 backdrop-blur-md border-gray-200 dark:border-white/5 text-gray-600 dark:text-gray-400' : 'bg-transparent border-transparent text-gray-800 dark:text-gray-300'}`}>
        <div className="flex items-center gap-2">
          <Truck size={12} className="text-primary" />
          <span>Free shipping on orders over $150</span>
        </div>
        <div className="flex items-center gap-2">
          <Globe2 size={12} className="text-primary" />
          <span>Worldwide delivery</span>
        </div>
        <div className="flex items-center gap-2">
          <RefreshCw size={12} className="text-primary" />
          <span>Easy returns</span>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className={`flex items-center justify-between px-6 md:px-12 py-4 border-b transition-all duration-300 ${isScrolled ? 'bg-white/80 dark:bg-black/80 backdrop-blur-md border-gray-200 dark:border-white/5' : 'bg-transparent border-transparent'}`}>
        {/* Logo */}
        <Link to="/" className="flex items-center">
          <img src="/logo.svg" alt="SEMO" className="h-6 md:h-8 hover:brightness-125 transition-all" />
        </Link>

        {/* Links */}
        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => {
            let isActive = false;

            if (location.pathname === '/') {
              if (link.path.includes('#')) {
                isActive = activeHash === link.path.replace('/#', '');
              }
            } else {
              isActive = location.pathname === link.path && !location.hash;
            }

            return (
              <a
                key={link.name}
                href={link.path}
                className={`relative text-[11px] tracking-widest uppercase transition-colors hover:text-black dark:hover:text-white ${isActive ? 'text-black dark:text-white font-bold' : 'text-gray-500 dark:text-gray-400'}`}
              >
                {link.name}
                {isActive && (
                  <motion.span
                    layoutId="navbar-indicator"
                    className="absolute -bottom-3 inset-x-0 mx-auto w-8 h-[2px] bg-primary shadow-[0_0_8px_#ab55f7]"
                  ></motion.span>
                )}
              </a>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-5 text-gray-700 dark:text-gray-300">

          <SearchBar />

          <SignedOut>
            <Link to="/sign-in" className="hover:text-primary transition-colors block" aria-label="Sign In">
              <User size={18} strokeWidth={1.5} />
            </Link>
          </SignedOut>

          <SignedIn>
            <Link to="/dashboard" className="block w-6 h-6 rounded-full overflow-hidden hover:ring-2 hover:ring-primary transition-all shadow-[0_0_8px_rgba(171,85,247,0.3)]" aria-label="Dashboard">
              <img src={user?.imageUrl} alt={user?.firstName || 'User'} className="w-full h-full object-cover" />
            </Link>
          </SignedIn>

          <button
            onClick={() => setIsCartOpen(true)}
            className="relative hover:text-primary transition-colors"
            aria-label="Shopping Cart"
          >
            <ShoppingBag size={18} strokeWidth={1.5} />
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-primary text-white text-[9px] font-bold h-3.5 w-3.5 rounded-full flex items-center justify-center shadow-[0_0_8px_#ab55f7]">
                {itemCount}
              </span>
            )}
          </button>

        </div>
      </nav>
    </header>
  );
}
