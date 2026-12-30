import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EASE_OUT } from '../lib/motion';

interface LoadingScreenProps {
  onComplete: () => void;
}

const words = [
  "Brrrrrr",
  "Clac clac",
  "XamWell"
];

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Progress counter
  useEffect(() => {
    let startTimestamp: number | null = null;
    const duration = 1200; // Breve: solo se ve una vez por sesión

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const elapsed = timestamp - startTimestamp;
      const currentProgress = Math.min((elapsed / duration) * 100, 100);
      
      setProgress(currentProgress);

      if (elapsed < duration) {
        requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          onCompleteRef.current();
        }, 250);
      }
    };
    requestAnimationFrame(step);
  }, []);

  // Derive word index from progress to keep them perfectly in sync
  const wordIndex = Math.min(
    Math.floor((progress / 100) * words.length),
    words.length - 1
  );

  // Define item heights for scroll calculation
  const itemHeight = typeof window !== 'undefined' && window.innerWidth < 768 ? 60 : 100;
  const listOffset = -(wordIndex - (words.length - 1) / 2) * itemHeight;

  return (
    <motion.div
      className="fixed inset-0 z-[9999] bg-bg flex items-center justify-center overflow-hidden"
      role="status"
      aria-label="Cargando XamWell"
      exit={{ opacity: 0, scale: 1.03, filter: 'blur(8px)' }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
    >
      {/* Brand Logo Corner */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute top-8 right-8 md:top-12 md:right-12"
      >
        <img src="/images/logo-icon-teal.webp" alt="" className="w-10 h-10 opacity-20" />
      </motion.div>

      {/* Scrolling List Container */}
      <div className="relative w-full overflow-hidden flex items-center justify-center">
        <motion.div
          animate={{ y: listOffset }}
          transition={{ 
            type: "spring", 
            stiffness: 70, 
            damping: 20, 
            mass: 1.2,
            restDelta: 0.001
          }}
          className="flex flex-col items-center"
        >
          {words.map((word, i) => (
            <div 
              key={i} 
              className={`h-[60px] md:h-[100px] flex items-center justify-center gap-6 transition-[opacity,transform,translate,scale,rotate,filter] duration-500 ease-out ${
                i === wordIndex ? 'opacity-100 scale-100 blur-0' : 'opacity-10 scale-90 blur-md'
              }`}
            >
              <span className={`text-5xl md:text-8xl font-black uppercase tracking-tighter ${
                i === wordIndex ? 'text-xam-teal' : 'text-xam-dark'
              }`}>
                {word}
              </span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom Metrics */}
      <div className="absolute bottom-12 left-8 right-8 md:left-12 md:right-12 flex justify-between items-end border-t border-xam-teal/5 pt-12">
        <div className="space-y-4">
          <p className="label-caps tracking-[0.3em] text-xam-muted">Calentando la máquina</p>
          <div className="flex gap-2">
            {[0, 1, 2, 3, 4, 5].map(i => (
              <motion.div 
                key={i}
                animate={{ 
                  height: [8, 16, 8],
                  opacity: [0.1, 0.4, 0.1]
                }}
                transition={{ 
                  duration: 2, 
                  repeat: Infinity, 
                  delay: i * 0.1,
                  ease: "easeInOut"
                }}
                className="w-1.5 bg-xam-teal"
              />
            ))}
          </div>
        </div>
        
        <div className="text-right">
          <p className="label-caps tracking-[0.3em] text-xam-muted mb-2">Imprimiendo</p>
          <span className="text-5xl md:text-8xl font-display text-xam-teal/10 italic leading-none block">
            {Math.round(progress).toString().padStart(3, '0')}%
          </span>
        </div>
      </div>

      <motion.div
        className="absolute bottom-0 left-0 right-0 h-1 bg-xam-teal origin-left"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: progress / 100 }}
        transition={{ duration: 0.1, ease: "linear" }}
      />
    </motion.div>
  );
}
