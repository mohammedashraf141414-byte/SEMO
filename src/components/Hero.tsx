import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import heroImg from '../assets/hero.png';

export default function Hero() {
  const { t } = useTranslation();

  return (
    <section id="hero" className="relative w-full h-screen flex flex-col items-center justify-between overflow-hidden bg-background pt-32 pb-20 ">

      {/* Background Image (The Shoe) */}
      <div className="absolute inset-0 z-0 flex items-center justify-center">
        <img
          src={heroImg}
          alt="SEMO Premium Sneaker"
          className="w-full h-full object-fit object-center opacity-90 mix-blend-multiply dark:mix-blend-lighten"
        />
        {/* Fade edges to background color seamlessly */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/80 z-10"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background z-10"></div>
      </div>

      {/* Top Content: Logo */}
      <div className="relative z-20 flex justify-center w-full px-4 mt-8 md:mt-0">
        <motion.img
          src="/logo.svg"
          alt="SEMO Logo"
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="w-full max-w-[280px] md:max-w-xl drop-shadow-[0_0_20px_rgba(171,85,247,0.6)] dark:invert-0 invert brightness-0 dark:brightness-100"
        />
      </div>

      {/* Bottom Content: Text and Button */}
      <div className="relative z-20 flex flex-col items-center text-center px-4 w-full">
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="text-xs md:text-sm lg:text-base uppercase mb-3 bg-gradient-to-b from-black to-gray-500 dark:from-white dark:to-[#B0B0B0] bg-clip-text text-transparent drop-shadow-[0_2px_8px_rgba(0,0,0,0.2)] dark:drop-shadow-[0_2px_8px_rgba(255,255,255,0.2)]"
          style={{ 
            fontFamily: "'Montserrat', sans-serif", 
            fontWeight: 700,
            letterSpacing: '1.2em', 
            paddingLeft: '1.2em',
            background: 'linear-gradient(180deg, #FFFFFF 0%, #B0B0B0 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0px 2px 8px rgba(255,255,255,0.2))'
          }}
        >
          {t('hero.premium_sneakers')}
        </motion.h1>

        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="text-[9px] md:text-[10px] lg:text-[14px] uppercase mb-10 text-primary dark:text-[#E9D5FF] [text-shadow:0_0_8px_rgba(171,85,247,0.4)] dark:[text-shadow:0_0_8px_rgba(171,85,247,0.8),0_0_15px_rgba(171,85,247,0.6),0_0_25px_rgba(216,180,254,0.4)]"
          style={{ 
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 600,
            letterSpacing: '1em', 
            paddingLeft: '1em',
            color: '#E9D5FF',
            textShadow: '0 0 8px rgba(171,85,247,0.8), 0 0 15px rgba(171,85,247,0.6), 0 0 25px rgba(216,180,254,0.4)'
          }}
        >
          {t('hero.own_every_step')}
        </motion.h2>

        <Link to="/shop">
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(171, 85, 247, 0.6)" }}
            whileTap={{ scale: 0.95 }}
            transition={{ delay: 0.9, duration: 0.5 }}
            className="px-8 py-3 rounded-full border border-primary bg-transparent hover:bg-primary transition-all duration-300 flex items-center gap-3 text-xs md:text-sm font-bold tracking-widest text-black dark:text-white hover:text-white shadow-[0_0_10px_rgba(171,85,247,0.2)]"
          >
            {t('hero.shop_now')}
            <span className="text-lg leading-none">›</span>
          </motion.button>
        </Link>
      </div>
    </section>
  );
}
