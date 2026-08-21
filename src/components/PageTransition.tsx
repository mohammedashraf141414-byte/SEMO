import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { settings } = useSettings();

  // If going to Home (or on Home), the curtain slides out to the Right.
  // When leaving Home, it slides in from the Right.
  // If going to any other page, it slides out to the Left.
  // When leaving another page, it slides in from the Left.
  const isGoingHome = location.pathname === '/';

  const curtainVariants = {
    initial: {
      x: '0%', // Start covering the screen
    },
    animate: {
      x: isGoingHome ? '100%' : '-100%', // Slide out to reveal page
      transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] as const, delay: 0.25 }
    },
    exit: {
      x: '0%', // Slide back in to cover the screen
      transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] as const }
    }
  };

  const contentVariants = {
    initial: { opacity: 0, scale: 0.98 },
    animate: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.4, delay: 0.4 } // Show page after curtain starts moving
    },
    exit: {
      opacity: 0,
      scale: 0.98,
      transition: { duration: 0.3 } // Hide page before curtain covers it fully
    }
  };

  return (
    <>
      <motion.div
        key={location.pathname + '-content'}
        variants={contentVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="w-full h-full flex-1 flex flex-col"
      >
        {children}
      </motion.div>

      <motion.div
        key={location.pathname + '-curtain'}
        variants={curtainVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050505] shadow-[0_0_50px_rgba(0,0,0,0.8)] pointer-events-none"
      >
        <div className="relative">
          {/* Glowing background */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="w-48 h-48 bg-primary/20 rounded-full blur-[60px]"
            />
          </div>

          {/* Logo */}
          <motion.img
            src="/logo.svg"
            alt={settings.storeName}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="h-12 relative z-10 drop-shadow-[0_0_20px_rgba(171,85,247,0.6)]"
          />
        </div>
      </motion.div>
    </>
  );
}
