import React from 'react';
import { LineByLineReveal } from './ScrollMotionPrimitives';

export const AchievementsSection: React.FC = () => {
  return (
    <section
      id="thank-you"
      aria-label="Thank You"
      className="min-h-[68vh] pt-40 sm:pt-56 pb-16 sm:pb-24 px-6 sm:px-10 lg:px-14 max-w-[1400px] mx-auto relative text-center flex flex-col items-center justify-end"
    >
      <LineByLineReveal
        as="h2"
        lines={['Thank You!']}
        accentWord="You!"
        accentColor="#e0b536"
        className="font-display text-[clamp(2.6rem,5.5vw,4.75rem)] font-bold tracking-[-0.03em] leading-[1.05]"
      />

      <p className="layer-body mt-5 text-base sm:text-xl text-[#C4C0B6] max-w-2xl mx-auto leading-relaxed">
        Thank you for exploring the Career LaunchPad showcase by the Department of Computer Science and Engineering (CSE-B), Hindusthan Institute of Technology!
      </p>

      <div className="layer-meta mt-8 flex items-center justify-center gap-4">
        <span className="h-px w-12 bg-[#e0b536]/55" aria-hidden="true" />
        <span className="font-mono-tabular text-xs sm:text-sm font-semibold uppercase tracking-[0.26em] text-[#e0b536]">
          CSE-B · Career LaunchPad
        </span>
        <span className="h-px w-12 bg-[#e0b536]/55" aria-hidden="true" />
      </div>
    </section>
  );
};
