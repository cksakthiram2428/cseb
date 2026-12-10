import React, { createContext, useContext, useEffect, useRef } from 'react';
import {
  motion,
  MotionValue,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* Context so child components can inherit dynamic clip-path, scale & opacity transitions */
interface LayeredRevealContextValue {
  progress: MotionValue<number>;
  clipPath: MotionValue<string>;
  scale: MotionValue<number>;
  opacity: MotionValue<number>;
}

const LayeredRevealContext = createContext<LayeredRevealContextValue | null>(null);

export const useLayeredReveal = () => useContext(LayeredRevealContext);

/* Helper to render a line with at most ONE sparingly highlighted word in #E05336 */
function renderLineContent(
  line: string,
  accentWord?: string,
  accentColor?: string
): React.ReactNode {
  if (!accentWord) return line;
  const idx = line.indexOf(accentWord);
  if (idx === -1) return line;

  const before = line.slice(0, idx);
  const after = line.slice(idx + accentWord.length);
  return (
    <>
      {before}
      <span
        className={accentColor ? undefined : 'text-[#E05336]'}
        style={accentColor ? { color: accentColor } : undefined}
      >
        {accentWord}
      </span>
      {after}
    </>
  );
}

/* 1. Layered Text Reveal with Zero-Gradient Linear Ink Light-Up & Smooth Easing */
interface LineByLineRevealProps {
  lines: string[];
  className?: string;
  lineClassName?: string;
  accentLineIndex?: number;
  accentWord?: string;
  accentColor?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  immediate?: boolean;
  ready?: boolean;
}

export const LineByLineReveal: React.FC<LineByLineRevealProps> = ({
  lines,
  className = '',
  lineClassName = '',
  accentLineIndex = -1,
  accentWord,
  accentColor,
  as = 'div',
  immediate = false,
  ready = true,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const lineNodes = Array.from(root.querySelectorAll<HTMLElement>('.lightup-line'));
    const inkNodes = Array.from(root.querySelectorAll<HTMLElement>('.lightup-ink'));
    if (lineNodes.length === 0) return;

    if (prefersReducedMotion) {
      gsap.set(lineNodes, { yPercent: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' });
      gsap.set(inkNodes, { clipPath: 'inset(0% 0% 0% 0%)' });
      return;
    }

    if (immediate && !ready) {
      gsap.set(lineNodes, { yPercent: 105, opacity: 0, clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(inkNodes, { clipPath: 'inset(0% 100% 0% 0%)' });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(lineNodes, { yPercent: 105, opacity: 0, clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(inkNodes, { clipPath: 'inset(0% 100% 0% 0%)' });

      const playAnimation = () => {
        // Tier 1: Layered vertical mask reveal with exponential ease-out
        gsap.to(lineNodes, {
          yPercent: 0,
          opacity: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.86,
          stagger: 0.11,
          ease: 'power4.out',
        });

        // Tier 2: Zero-gradient linear solid-ink light-up sweep across the letterforms
        gsap.to(inkNodes, {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.15,
          delay: 0.1,
          stagger: 0.14,
          ease: 'power3.out',
        });
      };

      if (immediate) {
        playAnimation();
      } else {
        ScrollTrigger.create({
          trigger: root,
          start: 'top 90%',
          once: true,
          onEnter: playAnimation,
        });
      }
    }, root);

    return () => ctx.revert();
  }, [lines.join('|'), accentWord, prefersReducedMotion, immediate, ready]);

  const HeadingTag = as;

  return (
    <HeadingTag ref={rootRef as React.Ref<never>} className={`parallax-title ${className}`}>
      {lines.map((line, index) => {
        const isAccentLine = index === accentLineIndex;

        return (
          <span key={index} className="block overflow-hidden py-0.5">
            <span className={`lightup-line relative block ${lineClassName}`}>
              {/* Base unlit mineral slate ink defines exact layout geometry */}
              <span className="block text-[#59666D] [text-shadow:none] select-none">
                {line}
              </span>
              {/* Foreground solid cotton paper ink (+ sparing single-word accent) */}
              <span
                aria-hidden="true"
                className={`lightup-ink absolute inset-0 block ${
                  isAccentLine && !accentWord ? 'text-[#E05336]' : 'text-[#F1EDE4]'
                }`}
              >
                {renderLineContent(line, accentWord, accentColor)}
              </span>
            </span>
          </span>
        );
      })}
    </HeadingTag>
  );
};

/* 1b. Single-Block Layered & Zero-Gradient Linear Ink Light-Up Text */
interface LinearLightTextProps {
  children: React.ReactNode;
  as?: 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div';
  className?: string;
  accent?: boolean;
  ready?: boolean;
}

export const LinearLightText: React.FC<LinearLightTextProps> = ({
  children,
  as = 'h3',
  className = '',
  accent = false,
  ready = true,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const inner = root.querySelector<HTMLElement>('.lightup-inner');
    const ink = root.querySelector<HTMLElement>('.lightup-ink');
    if (!inner || !ink) return;

    if (prefersReducedMotion) {
      gsap.set(inner, { yPercent: 0, opacity: 1 });
      gsap.set(ink, { clipPath: 'inset(0% 0% 0% 0%)' });
      return;
    }

    if (!ready) {
      gsap.set(inner, { yPercent: 45, opacity: 0 });
      gsap.set(ink, { clipPath: 'inset(0% 100% 0% 0%)' });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(inner, { yPercent: 45, opacity: 0 });
      gsap.set(ink, { clipPath: 'inset(0% 100% 0% 0%)' });

      ScrollTrigger.create({
        trigger: root,
        start: 'top 93%',
        once: true,
        onEnter: () => {
          gsap.to(inner, {
            yPercent: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power4.out',
          });
          gsap.to(ink, {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.05,
            delay: 0.08,
            ease: 'power3.out',
          });
        },
      });
    }, root);

    return () => ctx.revert();
  }, [prefersReducedMotion, ready]);

  const Tag = as;

  return (
    <Tag ref={rootRef as React.Ref<never>} className={`block overflow-hidden ${className}`}>
      <span className="lightup-inner relative block">
        <span className="block text-[#59666D] [text-shadow:none] select-none">{children}</span>
        <span
          aria-hidden="true"
          className={`lightup-ink absolute inset-0 block ${
            accent ? 'text-[#E05336]' : 'text-[#F1EDE4]'
          }`}
        >
          {children}
        </span>
      </span>
    </Tag>
  );
};

/* 2. Static Card Container (card hover/scale animations disabled) */
interface ZoomCard3DProps {
  children: React.ReactNode;
  className?: string;
  outerClassName?: string;
  delay?: number;
  enableTilt?: boolean;
}

export const ZoomCard3D: React.FC<ZoomCard3DProps> = ({
  children,
  className = '',
  outerClassName = '',
}) => {
  return (
    <div className={outerClassName}>
      <div className={className}>{children}</div>
    </div>
  );
};

/* 3. Layered Parallax Container */
interface ParallaxDepthLayerProps {
  children: React.ReactNode;
  offsetRange?: [number, number];
  className?: string;
}

export const ParallaxDepthLayer: React.FC<ParallaxDepthLayerProps> = ({
  children,
  offsetRange = [-10, 10],
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], offsetRange);

  return (
    <div ref={ref} className={className}>
      <motion.div style={prefersReducedMotion ? undefined : { y }}>{children}</motion.div>
    </div>
  );
};

/* 4. Match-Cut Layered Reveal Curtain (4-tier masked reveal + GSAP velocity-responsive Y-axis header/title parallax) */
interface LayeredRevealCurtainProps {
  children: React.ReactNode;
  layerIndex: number;
  hasStickyChild?: boolean;
  ready?: boolean;
  className?: string;
}

const LAYER_SELECTOR = '.staggered-reveal, .layer-tag, .layer-title, .layer-body, .layer-meta';
const PARALLAX_SELECTOR = '.parallax-header, .parallax-title, h1, h2, h3, h4';

export const LayeredRevealCurtain: React.FC<LayeredRevealCurtainProps> = ({
  children,
  layerIndex,
  hasStickyChild = false,
  ready = true,
  className = '',
}) => {
  const curtainRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const staticOne = useMotionValue(1);
  const staticClip = useMotionValue('inset(0% 0% 0% 0% round 0px)');

  const { scrollYProgress } = useScroll({
    target: curtainRef,
    offset: ['start end', 'end start'],
  });

  const { scrollYProgress: enterProgress } = useScroll({
    target: curtainRef,
    offset: ['start end', 'start 0.28'],
  });

  const { scrollYProgress: exitProgress } = useScroll({
    target: curtainRef,
    offset: ['end 0.85', 'end start'],
  });

  const isHeroLayer = layerIndex === 1;

  useEffect(() => {
    const container = curtainRef.current;
    if (!container) return;

    const getTierSpec = (el: HTMLElement) => {
      if (el.classList.contains('layer-tag')) {
        return {
          fromX: -18,
          fromY: 0,
          fromYPercent: 0,
          fromClip: 'inset(0% 100% 0% 0%)',
          duration: 0.7,
          tierDelay: 0,
        };
      }
      if (el.classList.contains('layer-title')) {
        return {
          fromX: 0,
          fromY: 26,
          fromYPercent: 20,
          fromClip: 'inset(100% 0% 0% 0%)',
          duration: 0.82,
          tierDelay: 0.08,
        };
      }
      if (el.classList.contains('layer-body')) {
        return {
          fromX: 0,
          fromY: 20,
          fromYPercent: 0,
          fromClip: 'inset(0% 0% 100% 0%)',
          duration: 0.74,
          tierDelay: 0.16,
        };
      }
      if (el.classList.contains('layer-meta')) {
        return {
          fromX: -14,
          fromY: 8,
          fromYPercent: 0,
          fromClip: 'inset(0% 100% 0% 0%)',
          duration: 0.68,
          tierDelay: 0.22,
        };
      }
      return {
        fromX: 0,
        fromY: 20,
        fromYPercent: 0,
        fromClip: 'inset(0% 0% 100% 0%)',
        duration: 0.72,
        tierDelay: 0.04,
      };
    };

    const sortByViewportVerticalPosition = (nodes: HTMLElement[]) =>
      [...nodes].sort((a, b) => {
        const rectA = a.getBoundingClientRect();
        const rectB = b.getBoundingClientRect();
        const dy = rectA.top - rectB.top;
        if (Math.abs(dy) > 10) return dy;
        return rectA.left - rectB.left;
      });

    const getTargets = () =>
      Array.from(container.querySelectorAll<HTMLElement>(LAYER_SELECTOR));

    const getParallaxTargets = () =>
      Array.from(container.querySelectorAll<HTMLElement>(PARALLAX_SELECTOR)).filter(
        (el) => !el.parentElement?.closest('.parallax-title, .parallax-header')
      );

    if (prefersReducedMotion) {
      const targets = getTargets();
      if (targets.length > 0) {
        gsap.set(targets, { clearProps: 'all', opacity: 1, x: 0, y: 0, yPercent: 0 });
        targets.forEach((el) => {
          el.dataset.staggeredDone = 'true';
        });
      }
      getParallaxTargets().forEach((el) => {
        gsap.set(el, { clearProps: 'transform' });
      });
      return;
    }

    let observer: MutationObserver | null = null;
    let refreshTimer = 0;
    const parallaxControllers: Array<{
      trigger: ScrollTrigger;
      yTo: ReturnType<typeof gsap.quickTo>;
      rangePx: number;
    }> = [];
    const parallaxSet = new Set<HTMLElement>();

    const attachVelocityParallax = (nodes: HTMLElement[]) => {
      nodes.forEach((el) => {
        if (el.dataset.parallaxAttached === 'true') return;
        el.dataset.parallaxAttached = 'true';
        parallaxSet.add(el);

        const isPrimarySectionTitle =
          el.classList.contains('parallax-title') ||
          el.tagName === 'H1' ||
          el.tagName === 'H2';
        const isSectionHeader = el.classList.contains('parallax-header');

        const rangePx = isPrimarySectionTitle ? 26 : isSectionHeader ? 18 : 12;
        const velocityFactor = isPrimarySectionTitle
          ? 0.0065
          : isSectionHeader
          ? 0.0045
          : 0.0032;
        const maxBoost = isPrimarySectionTitle ? 18 : isSectionHeader ? 12 : 9;

        const yTo = gsap.quickTo(el, 'y', {
          duration: 0.48,
          ease: 'power3.out',
        });

        const trigger = ScrollTrigger.create({
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            const baseOffset = (0.5 - self.progress) * rangePx;
            const velocityBoost = gsap.utils.clamp(
              -maxBoost,
              maxBoost,
              self.getVelocity() * velocityFactor
            );
            yTo(baseOffset + velocityBoost);
          },
        });

        parallaxControllers.push({ trigger, yTo, rangePx });
      });
    };

    const handleScrollEnd = () => {
      parallaxControllers.forEach(({ trigger, yTo, rangePx }) => {
        if (trigger.isActive) {
          yTo((0.5 - trigger.progress) * rangePx);
        }
      });
    };

    const animateNodes = (orderedNodes: HTMLElement[], baseStep = 0.045) => {
      orderedNodes.forEach((el, idx) => {
        el.dataset.staggeredDone = 'true';
        const spec = getTierSpec(el);
        const isParallaxNode = parallaxSet.has(el);

        gsap.to(el, {
          opacity: 1,
          x: 0,
          ...(isParallaxNode ? { yPercent: 0 } : { y: 0 }),
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: spec.duration,
          delay: Math.min(idx * baseStep, 0.36) + spec.tierDelay,
          ease: 'power4.out',
          overwrite: isParallaxNode ? false : 'auto',
          clearProps: isParallaxNode ? 'opacity,clipPath' : 'transform,opacity,clipPath',
        });
      });
    };

    const primeInitialState = (nodes: HTMLElement[]) => {
      nodes.forEach((el) => {
        const spec = getTierSpec(el);
        const isParallaxNode = parallaxSet.has(el);

        gsap.set(el, {
          opacity: 0,
          x: spec.fromX,
          ...(isParallaxNode ? { yPercent: spec.fromYPercent } : { y: spec.fromY }),
          clipPath: spec.fromClip,
        });
      });
    };

    const ctx = gsap.context(() => {
      attachVelocityParallax(getParallaxTargets());
      ScrollTrigger.addEventListener('scrollEnd', handleScrollEnd);

      const initialTargets = getTargets();
      if (initialTargets.length > 0) {
        const sorted = sortByViewportVerticalPosition(initialTargets);
        primeInitialState(sorted);

        if (isHeroLayer) {
          if (ready) {
            animateNodes(sorted, 0.048);
          }
        } else if (hasStickyChild) {
          ScrollTrigger.create({
            trigger: container,
            start: 'top 86%',
            once: true,
            onEnter: () => animateNodes(sorted, 0.045),
          });
        } else {
          ScrollTrigger.batch(sorted, {
            start: 'top 92%',
            once: true,
            onEnter: (batch) => {
              const orderedBatch = sortByViewportVerticalPosition(batch as HTMLElement[]);
              animateNodes(orderedBatch, 0.045);
            },
          });
        }
      }

      observer = new MutationObserver(() => {
        const freshParallax = getParallaxTargets().filter(
          (el) => el.dataset.parallaxAttached !== 'true'
        );
        if (freshParallax.length > 0) {
          attachVelocityParallax(freshParallax);
        }

        const freshTargets = getTargets().filter((el) => el.dataset.staggeredDone !== 'true');
        if (freshTargets.length > 0) {
          const orderedFresh = sortByViewportVerticalPosition(freshTargets);
          primeInitialState(orderedFresh);
          if (!isHeroLayer || ready) {
            animateNodes(orderedFresh, 0.035);
          }
          ScrollTrigger.refresh();
        }
      });

      observer.observe(container, { childList: true, subtree: true });
    }, container);

    refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);

    return () => {
      window.clearTimeout(refreshTimer);
      observer?.disconnect();
      ScrollTrigger.removeEventListener('scrollEnd', handleScrollEnd);
      getTargets().forEach((el) => {
        delete el.dataset.staggeredDone;
      });
      getParallaxTargets().forEach((el) => {
        delete el.dataset.parallaxAttached;
      });
      ctx.revert();
    };
  }, [hasStickyChild, isHeroLayer, prefersReducedMotion, ready]);

  const clipPath = staticClip;

  const opacity = useTransform([enterProgress, exitProgress], (values: number[]) => {
    const enter = values[0] ?? 1;
    const exit = values[1] ?? 0;
    if (prefersReducedMotion) return 1;

    if (!isHeroLayer && enter < 1) {
      return 0.85 + Math.max(0, Math.min(1, enter)) * 0.15;
    }
    if (exit > 0) {
      return 1 - Math.max(0, Math.min(1, exit)) * 0.1;
    }
    return 1;
  });

  const contextValue: LayeredRevealContextValue = {
    progress: scrollYProgress,
    clipPath,
    scale: staticOne,
    opacity: prefersReducedMotion ? staticOne : opacity,
  };

  return (
    <LayeredRevealContext.Provider value={contextValue}>
      <div
        ref={curtainRef}
        data-depth-layer={layerIndex}
        style={{ zIndex: layerIndex * 10 }}
        className={`relative bg-transparent ${className}`}
      >
        {children}
      </div>
    </LayeredRevealContext.Provider>
  );
};
