import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, MapPin, Gift, Ticket, X } from 'lucide-react';
import { useUser } from '@clerk/clerk-react';
import { usePromo } from '../context/PromoContext';
import { useSettings } from '../context/SettingsContext';
import { useState } from 'react';
import Hero from '../components/Hero';
import Brands from '../components/Brands';
import ProductsGrid from '../components/ProductsGrid';
import ActiveOffers from '../components/ActiveOffers';
import FeaturesStrip from '../components/FeaturesStrip';

export default function Home() {
  const { t } = useTranslation();
  const location = useLocation();
  const { user, isLoaded } = useUser();
  const { promoCodes } = usePromo();
  const { settings } = useSettings();
  const [hideBanner, setHideBanner] = useState(false);

  // Check if the user has any active unused vouchers
  const userEmail = user?.primaryEmailAddress?.emailAddress;
  const userVoucher = isLoaded && userEmail 
    ? promoCodes.find(p => p.isVoucher && p.isActive && p.timesUsed === 0 && p.userEmail?.toLowerCase() === userEmail.toLowerCase())
    : null;

  useEffect(() => {
    if (location.hash) {
      const element = document.getElementById(location.hash.slice(1));
      if (element) {
        // Small delay to ensure rendering is complete before scrolling
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [location]);

  return (
    <div className="flex flex-col min-h-screen">
      
      {/* Personalized Voucher Banner - Floating Bottom Center */}
      {userVoucher && !hideBanner && (
        <div className="fixed bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-md animate-in slide-in-from-bottom-10 fade-in duration-700 ease-out">
          <div className="bg-black/60 backdrop-blur-2xl border border-primary/30 p-5 rounded-3xl shadow-[0_10px_50px_rgba(171,85,247,0.25)] relative overflow-hidden group">
            {/* Animated Glow effect */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
            
            {/* Subtle animated pattern */}
            <div className="absolute inset-0 opacity-10 pointer-events-none transition-opacity group-hover:opacity-20" style={{ backgroundImage: "url('/logo-icon.svg')", backgroundSize: "80px 80px", backgroundRepeat: "repeat", animation: "slide 30s linear infinite" }} />
            
            <style dangerouslySetInnerHTML={{__html: `
              @keyframes slide {
                from { background-position: 0 0; }
                to { background-position: 100% 100%; }
              }
            `}} />

            <div className="relative z-10 flex items-start gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0 border border-primary/30 shadow-[0_0_15px_rgba(171,85,247,0.3)]">
                <Gift size={24} className="text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <h4 className="font-bold text-white text-base">
                    Congratulations, {user?.firstName || 'Valued Customer'}! 🎉
                  </h4>
                  <button 
                    onClick={() => setHideBanner(true)}
                    className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors -mt-1 -mr-1 shrink-0"
                  >
                    <X size={14} />
                  </button>
                </div>
                <p className="text-[13px] text-gray-300 mt-1.5 leading-relaxed">
                  You have a <span className="font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded border border-primary/20">{userVoucher.value} EGP</span> voucher waiting for you! It will be automatically applied at checkout.
                </p>
                <div className="mt-3 flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 w-max">
                  <Ticket size={14} className="text-gray-400" />
                  <span className="font-mono font-bold tracking-widest text-xs text-white">{userVoucher.code}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <Hero />
      <div className="container mx-auto px-6 py-12 flex flex-col gap-24">
        <div id="brands" className="scroll-mt-24"><Brands /></div>
        <ActiveOffers />
        <div id="new" className="scroll-mt-24"><ProductsGrid type="new" limit={5} /></div>
        <div id="best" className="scroll-mt-24"><ProductsGrid type="best" limit={5} /></div>
      </div>

      {/* About Section */}
      <section id="about" className="py-32 relative overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-7xl h-full flex items-center justify-center pointer-events-none opacity-20">
          <span className="text-[20vw] font-black uppercase tracking-tighter transition-all duration-1000 hover:scale-105" style={{ fontFamily: "'Montserrat', sans-serif", WebkitTextStroke: '2px rgba(255,255,255,0.3)', color: 'transparent' }}>
            SEMO
          </span>
        </div>

        <div className="container mx-auto px-6 relative z-10">
          {/* Header at top left */}
          <div className="mb-12">
            <p className="text-xs text-primary uppercase tracking-[0.3em] font-bold mb-2">Discover The Brand</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            {/* Left Image/Logo */}
            <div className="relative flex justify-center items-center">
              <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full w-3/4 h-3/4 m-auto"></div>
              <img src="/logo.svg" alt="SEMO Logo" className="relative z-10 w-3/4 max-w-sm drop-shadow-[0_0_30px_rgba(171,85,247,0.5)] animate-[pulse_4s_ease-in-out_infinite]" />
            </div>

            {/* Right Content */}
            <div className="flex flex-col space-y-8">
              <div>
                <h2 className="text-4xl md:text-5xl font-black tracking-wider uppercase mb-6" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                  {t('nav.about_us')}
                </h2>
                <p className="text-gray-400 leading-relaxed text-sm">
                  SEMO is a premium sneaker boutique dedicated to curating the most exclusive and highly sought-after footwear from around the globe.
                  Founded on the principle of premium quality, we believe that sneakers are not just footwear, but a statement of identity and art. 
                </p>
              </div>

              <div className="p-8 border border-white/10 rounded-3xl bg-white/[0.02] backdrop-blur-md relative overflow-hidden group hover:border-primary/30 transition-all duration-500 box-glow-hover">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[50px] -mr-10 -mt-10 transition-transform duration-500 group-hover:scale-150"></div>
                <h3 className="text-xl font-bold text-white mb-3 relative z-10 flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
                  Our Mission
                </h3>
                <p className="text-sm leading-relaxed text-gray-400 relative z-10">
                  To provide sneaker enthusiasts with a seamless, premium shopping experience, ensuring 100% authenticity and unparalleled customer service. We bridge the gap between high fashion and streetwear.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 relative bg-gray-50 dark:bg-black/40 flex items-center justify-center min-h-[80vh]">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px] opacity-20 pointer-events-none"></div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto bg-white/80 dark:bg-black/50 backdrop-blur-xl border border-gray-200 dark:border-white/10 rounded-[2rem] overflow-hidden flex flex-col md:flex-row shadow-xl dark:shadow-2xl relative">
            
            {/* Watermark Logo inside card */}
            <img src="/logo.svg" alt="SEMO" className="absolute top-1/2 left-1/4 -translate-y-1/2 -translate-x-1/2 w-96 opacity-[0.03] pointer-events-none blur-[2px]" />

            {/* Left Side: Info (Compact & Animated) */}
            <div className="md:w-2/5 p-8 md:p-10 relative overflow-hidden flex flex-col justify-between border-b md:border-b-0 md:border-r border-gray-200 dark:border-white/5">
              {/* Animated background orb */}
              <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-primary/30 rounded-full blur-[80px] animate-[pulse_6s_ease-in-out_infinite]"></div>
              
              <div className="relative z-10 h-full flex flex-col">
                <div className="mb-10">
                  <img src="/logo.svg" alt="SEMO Logo" className="h-8 mb-6 drop-shadow-[0_0_15px_rgba(171,85,247,0.4)] animate-[pulse_4s_ease-in-out_infinite]" />
                  <h2 className="text-2xl font-black tracking-wider uppercase mb-2 text-black dark:text-white" style={{ fontFamily: "'Montserrat', sans-serif" }}>{t('nav.contact')}</h2>
                  <p className="text-gray-500 dark:text-gray-400 text-xs">Reach out to our cyber-luxury support team.</p>
                </div>
                
                <div className="flex flex-col gap-6 mt-auto">
                  {[
                    { icon: <Mail size={16} />, title: 'Email', desc: settings.contactEmail || 'support@semo.com' },
                    { icon: <Phone size={16} />, title: 'Phone', desc: settings.contactPhone || '+20 100 000 0000' },
                    { icon: <MapPin size={16} />, title: 'Location', desc: settings.address || 'Cairo, Egypt' }
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-4 group">
                      <div className="p-3 rounded-xl bg-gray-100 dark:bg-white/[0.03] border border-gray-200 dark:border-white/5 text-primary group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-[0_0_10px_rgba(171,85,247,0)] group-hover:shadow-[0_0_15px_rgba(171,85,247,0.4)]">
                        {item.icon}
                      </div>
                      <div>
                        <h4 className="font-semibold text-xs text-gray-900 dark:text-gray-200">{item.title}</h4>
                        <p className="text-gray-500 dark:text-gray-400 text-[10px] font-mono mt-0.5 group-hover:text-primary transition-colors">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Side: Form (Compact) */}
            <div className="md:w-3/5 bg-gray-50/50 dark:bg-white/[0.01] p-8 md:p-10 relative z-10">
              <form className="flex flex-col gap-4" onSubmit={e => e.preventDefault()}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input type="text" className="w-full bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2.5 text-xs text-black dark:text-white focus:outline-none focus:border-primary focus:bg-gray-50 dark:focus:bg-white/[0.05] transition-all focus:shadow-[0_0_15px_rgba(171,85,247,0.1)]" placeholder="John Doe" />
                  <input type="email" className="w-full bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2.5 text-xs text-black dark:text-white focus:outline-none focus:border-primary focus:bg-gray-50 dark:focus:bg-white/[0.05] transition-all focus:shadow-[0_0_15px_rgba(171,85,247,0.1)]" placeholder="john@example.com" />
                </div>
                <input type="text" className="w-full bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2.5 text-xs text-black dark:text-white focus:outline-none focus:border-primary focus:bg-gray-50 dark:focus:bg-white/[0.05] transition-all focus:shadow-[0_0_15px_rgba(171,85,247,0.1)]" placeholder="Inquiry" />
                <textarea rows={3} className="w-full bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2.5 text-xs text-black dark:text-white focus:outline-none focus:border-primary focus:bg-gray-50 dark:focus:bg-white/[0.05] transition-all resize-none focus:shadow-[0_0_15px_rgba(171,85,247,0.1)]" placeholder="Your message..."></textarea>
                <button className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-lg transition-all hover:shadow-[0_0_20px_rgba(171,85,247,0.6)] hover:-translate-y-0.5 mt-2 text-[10px] tracking-[0.2em] uppercase flex items-center justify-center gap-2 group">
                  Send Transmission
                  <span className="text-lg leading-none group-hover:translate-x-1 transition-transform">›</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <FeaturesStrip />
    </div>
  );
}
