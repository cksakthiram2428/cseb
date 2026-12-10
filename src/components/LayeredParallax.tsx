import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { LineByLineReveal } from './ScrollMotionPrimitives';

export const LayeredParallax: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const midLayerY = useTransform(scrollYProgress, [0, 1], [12, -12]);
  const scrubWidth = useTransform(scrollYProgress, [0.1, 0.85], ['0%', '100%']);

  return (
    <section
      ref={containerRef}
      className="relative py-14 px-6 sm:px-10 lg:px-14 max-w-[1400px] mx-auto overflow-hidden"
    >
      <div className="w-full h-0.5 bg-[#59666D]/25 overflow-hidden mb-10">
        <motion.div
          style={{ width: scrubWidth }}
          className="h-full bg-[#F1EDE4]"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-end">
        <div className="lg:col-span-7">
          <LineByLineReveal
            as="h2"
            lines={[
              'A Decade of Academic',
              'Rigor, Open Research,',
              'and Engineering Craft',
            ]}
            accentWord="Open Research"
            accentColor="#e0bd36"
            className="text-[clamp(2rem,4vw,3.5rem)] font-bold leading-[1.06] tracking-[-0.025em]"
          />
        </div>

        <div className="lg:col-span-4 lg:col-start-9">
          <motion.div style={{ y: midLayerY }}>
            <p className="layer-body text-base sm:text-lg text-[#C4C0B6] leading-[1.65]">
              Every capstone project ships with reproducible benchmarks, verified security models, and open documentation ready for peer review.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
