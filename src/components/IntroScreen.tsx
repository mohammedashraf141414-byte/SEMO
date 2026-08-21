import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSettings } from '../context/SettingsContext';



const RealisticSpotlight = ({ 
  delay, side 
}: { 
  delay: number; side: 'bottom' | 'top' | 'left' | 'right' 
}) => {
  let baseStyle: React.CSSProperties = {
    position: 'absolute',
    pointerEvents: 'none',
    mixBlendMode: 'screen',
  };
  
  let initial: any = {};
  let animate: any = {};

  if (side === 'bottom') {
    baseStyle = { 
      ...baseStyle, 
      bottom: '-10vh', left: '50%', transformOrigin: 'bottom center',
      width: '400px', height: '150vh',
      background: 'linear-gradient(to top, rgba(171,85,247,0.8) 0%, transparent 100%)',
      clipPath: 'polygon(45% 100%, 55% 100%, 100% 0, 0 0)'
    };
    initial = { opacity: 0, rotate: -30, x: '-50%' };
    animate = { opacity: [0, 1, 0], rotate: 30, x: '-50%' };
  } else if (side === 'top') {
    baseStyle = { 
      ...baseStyle, 
      top: '-10vh', left: '50%', transformOrigin: 'top center',
      width: '400px', height: '150vh',
      background: 'linear-gradient(to bottom, rgba(171,85,247,0.8) 0%, transparent 100%)',
      clipPath: 'polygon(45% 0, 55% 0, 100% 100%, 0 100%)'
    };
    initial = { opacity: 0, rotate: 30, x: '-50%' };
    animate = { opacity: [0, 1, 0], rotate: -30, x: '-50%' };
  } else if (side === 'right') {
    baseStyle = { 
      ...baseStyle, 
      right: '-10vw', top: '50%', transformOrigin: 'right center',
      width: '150vw', height: '400px',
      background: 'linear-gradient(to left, rgba(171,85,247,0.8) 0%, transparent 100%)',
      clipPath: 'polygon(100% 45%, 100% 55%, 0 100%, 0 0)'
    };
    initial = { opacity: 0, rotate: -30, y: '-50%' };
    animate = { opacity: [0, 1, 0], rotate: 30, y: '-50%' };
  } else if (side === 'left') {
    baseStyle = { 
      ...baseStyle, 
      left: '-10vw', top: '50%', transformOrigin: 'left center',
      width: '150vw', height: '400px',
      background: 'linear-gradient(to right, rgba(171,85,247,0.8) 0%, transparent 100%)',
      clipPath: 'polygon(0 45%, 0 55%, 100% 100%, 100% 0)'
    };
    initial = { opacity: 0, rotate: 30, y: '-50%' };
    animate = { opacity: [0, 1, 0], rotate: -30, y: '-50%' };
  }

  return (
    <motion.div
      initial={initial}
      animate={animate}
      transition={{ duration: 1.5, delay, ease: "easeInOut" }}
      style={baseStyle}
    />
  );
};

const PaparazziFlash = ({ x, y, delay }: { x: string, y: string, delay: number }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0 }}
    animate={{ opacity: [0, 1, 0], scale: [0, 1.5, 0] }}
    transition={{ duration: 0.3, delay, ease: "easeOut" }}
    className="absolute w-96 h-96 mix-blend-screen pointer-events-none"
    style={{
      left: x,
      top: y,
      transform: 'translate(-50%, -50%)',
      background: 'radial-gradient(circle, #ffffff 0%, rgba(171,85,247,0.6) 15%, transparent 60%)',
    }}
  />
);

export default function IntroScreen() {
  const { settings } = useSettings();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasSeenIntro = sessionStorage.getItem('hasSeenIntro');
    
    if (!hasSeenIntro || window.location.hostname === 'localhost') {
      setIsVisible(true);
      
      // Decreased duration to 6000ms (3.5s reveal + 1.5s spin + 1s hold)
      const timer = setTimeout(() => {
        setIsVisible(false);
        sessionStorage.setItem('hasSeenIntro', 'true');
      }, 6000);

      return () => clearTimeout(timer);
    }
  }, []);

  const paparazzi = Array.from({ length: 25 }).map((_, i) => ({
    id: i,
    x: (Math.random() * 100) + '%',
    y: (Math.random() * 100) + '%',
    delay: 2.0 + Math.random() * 2.0, // Flashes happen between 2s and 4s
  }));

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="intro-screen"
          initial={{ opacity: 1 }}
          exit={{ 
            opacity: 0,
            scale: 1.15,
            transition: { duration: 1, ease: [0.76, 0, 0.24, 1] } 
          }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-[#050505] overflow-hidden perspective-1000"
        >
          {/* Phase 1: Realistic Sweeping Spotlights */}
          <RealisticSpotlight side="bottom" delay={0} />
          <RealisticSpotlight side="top" delay={0.5} />
          <RealisticSpotlight side="right" delay={1.0} />
          <RealisticSpotlight side="left" delay={1.5} />

          {/* Phase 2: Paparazzi Flashes */}
          {paparazzi.map(flash => (
            <PaparazziFlash key={flash.id} x={flash.x} y={flash.y} delay={flash.delay} />
          ))}

          {/* Phase 3: The Center Reveal */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.5, delay: 3.5, ease: "backOut" }}
            className="relative z-10 flex flex-col items-center justify-center w-full h-full"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Massive central glow acting as the final spotlight on the logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 3.5, duration: 1.5, ease: "easeOut" }}
              className="absolute w-[100vw] h-[100vw] max-w-[800px] max-h-[800px] bg-primary/20 rounded-full blur-[150px] pointer-events-none mix-blend-screen"
            />
            
            {/* Spinning Container on Y-axis */}
            <motion.div
              initial={{ rotateY: -720 }}
              animate={{ rotateY: 0 }}
              transition={{ duration: 1.5, ease: "easeOut", delay: 3.5 }}
              className="flex items-center justify-center relative"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* The Logo */}
              <img 
                src="/logo.svg" 
                alt={settings.storeName}
                className="h-20 md:h-28 drop-shadow-[0_0_40px_rgba(171,85,247,1)]"
                style={{ transform: 'translateZ(20px)' }} // 3D depth effect
              />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
