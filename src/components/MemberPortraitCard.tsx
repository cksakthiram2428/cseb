import React from 'react';
import { getMemberPhotoSpec, getMemberPortraitStyle } from '../data/showcaseProjects';

interface AccentTheme {
  borderGradient: string;
  glow: string;
  lineColor: string;
  badgeBg: string;
  textAccent: string;
}

const CARD_ACCENTS: AccentTheme[] = [
  {
    borderGradient: 'linear-gradient(155deg, rgba(56,189,248,0.95), rgba(56,189,248,0.28) 50%, rgba(56,189,248,0.85))',
    glow: 'drop-shadow(0 0 12px rgba(56,189,248,0.42))',
    lineColor: '#38bdf8',
    badgeBg: 'rgba(56,189,248,0.16)',
    textAccent: '#7dd3fc',
  },
  {
    borderGradient: 'linear-gradient(155deg, rgba(192,132,252,0.95), rgba(168,85,247,0.28) 50%, rgba(232,121,249,0.85))',
    glow: 'drop-shadow(0 0 12px rgba(192,132,252,0.42))',
    lineColor: '#c084fc',
    badgeBg: 'rgba(192,132,252,0.16)',
    textAccent: '#e9d5ff',
  },
  {
    borderGradient: 'linear-gradient(155deg, rgba(229,193,88,0.95), rgba(212,175,55,0.28) 50%, rgba(251,191,36,0.85))',
    glow: 'drop-shadow(0 0 12px rgba(229,193,88,0.42))',
    lineColor: '#e5c158',
    badgeBg: 'rgba(229,193,88,0.16)',
    textAccent: '#fde68a',
  },
  {
    borderGradient: 'linear-gradient(155deg, rgba(45,212,191,0.95), rgba(20,184,166,0.28) 50%, rgba(52,211,153,0.85))',
    glow: 'drop-shadow(0 0 12px rgba(45,212,191,0.42))',
    lineColor: '#2dd4bf',
    badgeBg: 'rgba(45,212,191,0.16)',
    textAccent: '#99f6e4',
  },
];

const CHAMFER_CLIP =
  'polygon(10px 0%, calc(100% - 10px) 0%, 100% 10px, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0% calc(100% - 10px), 0% 10px)';

const INNER_CHAMFER_CLIP =
  'polygon(9px 0%, calc(100% - 9px) 0%, 100% 9px, 100% calc(100% - 9px), calc(100% - 9px) 100%, 9px 100%, 0% calc(100% - 9px), 0% 9px)';

interface MemberPortraitCardProps {
  name: string;
  index: number;
  role?: string;
  size?: 'showcase' | 'modal';
}

export const MemberPortraitCard: React.FC<MemberPortraitCardProps> = ({
  name,
  index,
  role,
  size = 'showcase',
}) => {
  const accent = CARD_ACCENTS[index % CARD_ACCENTS.length];
  const spec = getMemberPhotoSpec(name);
  const photoStyle = spec ? getMemberPortraitStyle(spec, 0.75, 40) : undefined;
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const dimensionsClass =
    size === 'modal'
      ? 'w-[106px] h-[142px]'
      : 'w-[92px] h-[124px] xl:w-[98px] xl:h-[132px]';

  return (
    <div
      className={`group relative shrink-0 ${dimensionsClass} transition-transform duration-300 hover:-translate-y-1`}
      style={{ filter: accent.glow }}
    >
      {/* Glowing chamfered outer frame */}
      <div
        className="w-full h-full p-[1.5px]"
        style={{
          clipPath: CHAMFER_CLIP,
          background: accent.borderGradient,
        }}
      >
        {/* Dark glass inner viewport */}
        <div
          className="relative w-full h-full overflow-hidden bg-[#070b14]"
          style={{ clipPath: INNER_CHAMFER_CLIP }}
        >
          {/* Face-centered member portrait */}
          {spec ? (
            <img
              src={spec.url}
              alt={name}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              style={photoStyle}
              className="select-none pointer-events-none brightness-[1.03] contrast-[1.04]"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#0c1220] text-white font-display font-bold text-lg tracking-wider">
              {initials}
            </div>
          )}

          {/* Subtle holographic edge vignette so bright backgrounds blend into HUD frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              boxShadow: `inset 0 0 18px rgba(5, 8, 17, 0.72), inset 0 1px 0 ${accent.lineColor}55`,
            }}
          />

          {/* Faint holographic scanlines + top accent micro-bar */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20 mix-blend-screen"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to bottom, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 4px)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[5px] left-1/2 -translate-x-1/2 w-7 h-[2px] rounded-full opacity-90"
            style={{ backgroundColor: accent.lineColor }}
          />

          {/* Left & right HUD side ticks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[3px] top-1/2 -translate-y-1/2 w-[2px] h-5 rounded-full opacity-75"
            style={{ backgroundColor: accent.lineColor }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[3px] top-1/2 -translate-y-1/2 w-[2px] h-5 rounded-full opacity-75"
            style={{ backgroundColor: accent.lineColor }}
          />

          {/* Bottom dark gradient + centered HUD nameplate */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#050811] via-[#050811]/82 to-transparent"
          />
          <div className="absolute inset-x-1.5 bottom-1.5 flex flex-col items-center text-center">
            <div
              aria-hidden="true"
              className="w-8 h-[1px] mb-1 opacity-75"
              style={{ backgroundColor: accent.lineColor }}
            />
            <p className="text-[10.5px] font-semibold text-white tracking-tight leading-[1.15] line-clamp-2 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
              {name}
            </p>
            {role && (
              <p
                className="text-[8.5px] font-mono-tabular uppercase tracking-wider mt-0.5 line-clamp-1 opacity-90"
                style={{ color: accent.textAccent }}
              >
                {role}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
