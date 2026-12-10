import React from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { Button } from 'glisse';
import {
  LineByLineReveal,
  ParallaxDepthLayer,
} from './ScrollMotionPrimitives';
import { Student } from '../types';

interface HeroProps {
  onOpenRsvp?: () => void;
  onReloadCurtain: () => void;
  onExploreProjects: () => void;
  onInspectFeatured?: (student: Student) => void;
  ready?: boolean;
}

export const Hero: React.FC<HeroProps> = ({
  onReloadCurtain,
  onExploreProjects,
  ready = true,
}) => {
  return (
    <section className="relative min-h-screen flex flex-col justify-center pt-28 sm:pt-32 pb-20 px-6 sm:px-10 lg:px-14 max-w-[1400px] mx-auto">
      {/* Main Editorial Split: Spacious Display Typography Left, Lead Logo Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        <div className="lg:col-span-7 relative z-20 flex flex-col justify-center">
          <LineByLineReveal
            as="h1"
            immediate
            ready={ready}
            lines={[
              'Career LaunchPad:',
              'Your Future',
              'Starts Here',
            ]}
            accentWord="Future"
            accentColor="#e0b536"
            className="text-[clamp(2.85rem,6vw,5.4rem)] font-bold tracking-[-0.03em] leading-[1.01] mb-8"
          />

          <ParallaxDepthLayer offsetRange={[-8, 8]}>
            <div className="layer-meta flex flex-wrap items-center gap-4">
              <Button
                variant="filled"
                tint="#e0b836"
                size="lg"
                onClick={onExploreProjects}
                style={{ color: '#ffffff', backgroundColor: '#e0b836' }}
                className="text-xs uppercase tracking-[0.12em] font-semibold"
              >
                Explore Projects
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                variant="glass"
                size="lg"
                onClick={onReloadCurtain}
                className="text-xs uppercase tracking-[0.12em] font-semibold"
              >
                Reload Curtain
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </ParallaxDepthLayer>
        </div>

        {/* Clean Lead Logo */}
        <div className="lg:col-span-5 relative z-10">
          <div className="relative aspect-[16/10] w-full overflow-hidden border-0 bg-transparent">
            <img
              src="/assets/aistudio/nexora_logo_transparent.png"
              alt="NEXORA showcase logo"
              decoding="async"
              className="w-full h-full object-contain bg-transparent border-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
