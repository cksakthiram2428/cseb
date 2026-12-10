import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

interface PreloaderProps {
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(!prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, 900);

    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, 1050);

    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete, prefersReducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] surface-concrete flex flex-col items-center justify-center px-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-5"
          >
            <svg
              width="48"
              height="48"
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M24 4L42 38H6L24 4Z"
                stroke="#F1EDE4"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M24 14L33 33H15L24 14Z"
                fill="#F1EDE4"
                fillOpacity="0.92"
              />
              <circle cx="24" cy="4" r="2.6" fill="#E05336" />
            </svg>

            <div className="text-center">
              <p className="font-display text-lg font-bold tracking-tight text-[#F1EDE4]">
                Apex ’26
              </p>
            </div>

            <div className="w-44 h-0.5 bg-[#59666D]/40 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.82, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: '0% 50%' }}
                className="w-full h-full bg-[#E05336]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
