import React from 'react';
import { motion } from 'motion/react';

const PLEAT_WEIGHTS = [1.14, 0.92, 1.08, 0.9, 1.12, 0.95, 1.06, 0.91, 1.09, 0.96, 1.05];
const CINEMATIC_EASE: [number, number, number, number] = [0.74, 0, 0.18, 1];
const CLOSE_EASE: [number, number, number, number] = [0.58, 0, 0.22, 1];
const FABRIC_CLOSE_EASE: [number, number, number, number] = [0.42, 0, 0.2, 1];

interface CurtainProps {
  side: 'left' | 'right';
  isOpen: boolean;
  isClosing: boolean;
  reducedMotion: boolean;
}

export const Curtain: React.FC<CurtainProps> = ({ side, isOpen, isClosing, reducedMotion }) => {
  const isLeft = side === 'left';
  const targetX = isOpen ? (isLeft ? '-114%' : '114%') : '0%';
  const pleatCount = PLEAT_WEIGHTS.length;

  const outerTransition = reducedMotion
    ? { duration: 0.38, ease: 'easeOut' as const }
    : isClosing
      ? {
          duration: 1.45,
          ease: CLOSE_EASE,
        }
      : {
          duration: 2.5,
          times: isOpen ? [0, 0.32, 0.72, 1] : undefined,
          ease: CINEMATIC_EASE,
        };

  const outerAnimate =
    reducedMotion || !isOpen
      ? { x: targetX, z: 0, rotateY: 0, rotateZ: 0 }
      : {
          x: targetX,
          z: [0, 62, 34, 0],
          rotateY: isLeft ? [0, -18, -26, -12] : [0, 18, 26, 12],
          rotateZ: isLeft ? [0, -2.4, -1.1, 0] : [0, 2.4, 1.1, 0],
        };

  const fabricTransition = reducedMotion
    ? { duration: 0.32 }
    : isClosing
      ? {
          duration: 1.42,
          ease: FABRIC_CLOSE_EASE,
        }
      : {
          duration: 2.5,
          times: isOpen ? [0, 0.32, 0.72, 1] : undefined,
          ease: CINEMATIC_EASE,
        };

  const fabricAnimate =
    reducedMotion || !isOpen
      ? { scaleX: 1, skewX: 0 }
      : {
          scaleX: [1, 0.9, 0.82, 0.86],
          skewX: isLeft ? [0, -2.4, -1.1, 0] : [0, 2.4, 1.1, 0],
        };

  return (
    <motion.div
      className={`curtain-panel-outer curtain-panel-outer--${side}`}
      initial={false}
      animate={outerAnimate}
      transition={outerTransition}
      aria-hidden="true"
    >
      <motion.div
        className="curtain-trailing-shadow"
        initial={false}
        animate={{ opacity: isOpen ? 1 : 0 }}
        transition={{ duration: reducedMotion ? 0.25 : isClosing ? 1.2 : 0.45, ease: 'easeInOut' }}
      />

      <motion.div
        className="curtain-panel-inner"
        initial={false}
        animate={fabricAnimate}
        transition={fabricTransition}
      >
        {PLEAT_WEIGHTS.map((weight, index) => {
          const leadingOffset = isLeft ? pleatCount - 1 - index : index;
          const foldSign = index % 2 === 0 ? 1 : -1;

          const pleatAnimate =
            reducedMotion || !isOpen
              ? { rotateY: 0, z: 0, scaleX: 1 }
              : {
                  rotateY: [0, foldSign * 18, foldSign * 32, foldSign * 22],
                  z: [0, foldSign * 16, foldSign * 24, foldSign * 12],
                  scaleX: [1, 0.94, 0.88, 0.92],
                };

          const pleatTransition =
            reducedMotion || !isOpen
              ? {
                  duration: reducedMotion ? 0.3 : isClosing ? 1.32 : 0.25,
                  delay: !reducedMotion && isClosing ? leadingOffset * 0.018 : 0,
                  ease: CLOSE_EASE,
                }
              : {
                  duration: 2.18,
                  delay: leadingOffset * 0.026,
                  times: [0, 0.35, 0.75, 1],
                  ease: CINEMATIC_EASE,
                };

          return (
            <motion.div
              key={`${side}-pleat-${index}`}
              className={`curtain-pleat ${index > 7 ? 'curtain-pleat--desktop-only' : ''}`}
              style={{
                flex: `${weight} 1 0%`,
                transformOrigin: isLeft ? 'left center' : 'right center',
              }}
              initial={false}
              animate={pleatAnimate}
              transition={pleatTransition}
            />
          );
        })}

        <div className="curtain-velvet-nap" />
        <div className="curtain-lighting-sheen" />
        <div className="curtain-seam-trim" />
        <div className="curtain-bottom-hem" />
      </motion.div>
    </motion.div>
  );
};
