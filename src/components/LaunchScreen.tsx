import React from 'react';
import { motion } from 'motion/react';
import { Curtain } from './Curtain';

export type CurtainStage = 'closed' | 'opening' | 'opened' | 'closing';

const VALANCE_SWAGS = [0, 1, 2, 3, 4, 5];

const DUST_MOTES = [
  { left: '34%', top: '32%', duration: '8.5s', delay: '0s' },
  { left: '42%', top: '24%', duration: '10s', delay: '1.2s' },
  { left: '48%', top: '38%', duration: '7.5s', delay: '0.6s' },
  { left: '53%', top: '28%', duration: '9.2s', delay: '2.1s' },
  { left: '59%', top: '44%', duration: '8.8s', delay: '0.9s' },
  { left: '64%', top: '31%', duration: '10.5s', delay: '1.7s' },
  { left: '38%', top: '56%', duration: '9.6s', delay: '2.4s' },
  { left: '46%', top: '63%', duration: '8.1s', delay: '1.4s' },
  { left: '56%', top: '58%', duration: '9.9s', delay: '0.4s' },
  { left: '62%', top: '64%', duration: '8.4s', delay: '2.9s' },
];

interface LaunchScreenProps {
  stage: CurtainStage;
  onReveal: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  reducedMotion: boolean;
}

export const LaunchScreen: React.FC<LaunchScreenProps> = ({
  stage,
  onReveal,
  soundEnabled,
  onToggleSound,
  reducedMotion,
}) => {
  const isOpen = stage === 'opening' || stage === 'opened';
  const isOpened = stage === 'opened';
  const isClosing = stage === 'closing';
  const showLaunchCard = stage === 'closed';

  return (
    <section
      className={`launch-stage ${isOpened ? 'launch-stage--opened' : ''}`}
      aria-label="Theatre Curtain Reveal Screen"
      aria-hidden={isOpened}
    >
      <motion.div
        className="stage-back-shadow"
        initial={false}
        animate={{ opacity: isOpen ? 0 : 1 }}
        transition={
          reducedMotion
            ? { duration: 0.35 }
            : {
                duration: isClosing ? 1.15 : 1.9,
                delay: isOpen ? 0.15 : isClosing ? 0.08 : 0,
                ease: [0.4, 0, 0.2, 1],
              }
        }
      />

      <Curtain side="left" isOpen={isOpen} isClosing={isClosing} reducedMotion={reducedMotion} />
      <Curtain side="right" isOpen={isOpen} isClosing={isClosing} reducedMotion={reducedMotion} />

      <motion.div
        className="curtain-valance"
        aria-hidden="true"
        initial={false}
        animate={
          reducedMotion
            ? { opacity: isOpen ? 0 : 1 }
            : {
                y: isOpen ? '-120%' : '0%',
                z: isOpen ? -80 : 0,
                rotateX: isOpen ? 42 : 0,
                opacity: isOpen ? 0 : 1,
              }
        }
        transition={
          reducedMotion
            ? { duration: 0.3 }
            : {
                duration: isClosing ? 1.15 : 1.55,
                delay: isOpen ? 0.16 : isClosing ? 0.14 : 0,
                ease: [0.42, 0, 0.2, 1],
              }
        }
      >
        {VALANCE_SWAGS.map((swag) => (
          <div key={swag} className="curtain-valance__swag" />
        ))}
      </motion.div>

      <motion.div
        className="stage-atmosphere"
        aria-hidden="true"
        initial={false}
        animate={{ opacity: isOpen ? 0 : 1 }}
        transition={
          reducedMotion
            ? { duration: 0.3 }
            : {
                duration: isClosing ? 1.25 : 1.6,
                delay: isClosing ? 0.12 : 0,
                ease: [0.4, 0, 0.2, 1],
              }
        }
      >
        <div className="stage-spotlight" />
        <div className="stage-vignette" />
        {!reducedMotion && (
          <div className="stage-motes">
            {DUST_MOTES.map((mote, idx) => (
              <span
                key={idx}
                className="stage-mote"
                style={
                  {
                    left: mote.left,
                    top: mote.top,
                    '--mote-duration': mote.duration,
                    '--mote-delay': mote.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}
      </motion.div>

      <div className="launch-overlay">
        <motion.div
          className="launch-card"
          initial={false}
          animate={
            showLaunchCard
              ? { opacity: 1, y: 0, z: 0, rotateX: 0, scale: 1, filter: 'blur(0px)' }
              : reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -6, z: -24, rotateX: 4, scale: 0.98, filter: 'blur(1px)' }
          }
          transition={
            reducedMotion
              ? { duration: 0.2 }
              : {
                  duration: showLaunchCard ? 0.38 : 0.28,
                  ease: [0.16, 1, 0.3, 1],
                }
          }
          style={{ pointerEvents: showLaunchCard ? 'auto' : 'none' }}
        >
          <div className="launch-ornament" aria-hidden="true">
            <span className="launch-ornament__line" />
            <span className="launch-ornament__diamond" />
            <span className="launch-ornament__line" />
          </div>

          <p className="launch-brand">APEX ’26 • CLASS OF 2026</p>

          <h1 className="launch-heading">A NEW EXPERIENCE AWAITS</h1>

          <p className="launch-subtitle">Something extraordinary is about to begin.</p>

          <button
            type="button"
            className="launch-btn"
            onClick={onReveal}
            disabled={!showLaunchCard}
            aria-label="Reveal the Class of 2026 Convocation Showcase"
          >
            <span>REVEAL</span>
          </button>

          <button
            type="button"
            className="launch-sound-toggle"
            onClick={onToggleSound}
            disabled={!showLaunchCard}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute opening sound effect' : 'Enable opening sound effect'}
          >
            {soundEnabled ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M11 5L6 9H2v6h4l5 4V5z" strokeLinejoin="round" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" strokeLinecap="round" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M11 5L6 9H2v6h4l5 4V5z" strokeLinejoin="round" />
                <path d="M23 9l-6 6M17 9l6 6" strokeLinecap="round" />
              </svg>
            )}
            <span>{soundEnabled ? 'Sound On' : 'Sound Muted'}</span>
          </button>
        </motion.div>
      </div>
    </section>
  );
};
