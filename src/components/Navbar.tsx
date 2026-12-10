import React, { useState, useEffect } from 'react';
import { Menu, X, RotateCcw, Volume2, VolumeX } from 'lucide-react';

interface NavbarProps {
  onOpenRsvp?: () => void;
  onOpenFeature?: (featureKey: string) => void;
  onReplayCurtain?: () => void;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onReplayCurtain,
  soundEnabled = true,
  onToggleSound,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'py-4 surface-concrete' : 'py-6 bg-transparent'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14 flex items-center justify-between gap-8">
        {/* Zone 1: Original Geometric Prism Logo + Wordmark */}
        <a
          href="#"
          className="flex items-center gap-3 text-[#F1EDE4] hover:text-[#C4C0B6] transition-colors whitespace-nowrap shrink-0"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M24 4L42 38H6L24 4Z"
              stroke="#F1EDE4"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              d="M24 15L32.5 32.5H15.5L24 15Z"
              fill="#F1EDE4"
            />
            <circle cx="24" cy="4" r="2.8" fill="#E05336" />
          </svg>
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight">
            Apex ’26
          </span>
        </a>

        {/* Zone 2: 4 Simple Single-Line Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm text-[#C4C0B6] font-medium">
          <a
            href="#projects"
            className="hover:text-[#F1EDE4] transition-colors whitespace-nowrap shrink-0"
          >
            Projects
          </a>
          <a
            href="#thank-you"
            className="hover:text-[#F1EDE4] transition-colors whitespace-nowrap shrink-0"
          >
            Thank You
          </a>
        </nav>

        {/* Zone 3: Sound & Replay Curtain Controls */}
        {/* {(onReplayCurtain || onToggleSound) && (
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {onToggleSound && (
              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? 'Mute curtain sound effects' : 'Enable curtain sound effects'}
                title={soundEnabled ? 'Sound On' : 'Sound Muted'}
                className="p-2 rounded-sm border border-[#F1EDE4]/15 text-[#C4C0B6] hover:text-[#F1EDE4] hover:border-[#e5c158]/50 transition-colors cursor-pointer"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            )}
            {onReplayCurtain && (
              <button
                type="button"
                onClick={onReplayCurtain}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#e5c158]/40 text-xs font-mono-tabular uppercase tracking-wider text-[#e5c158] hover:bg-[#e5c158]/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Curtain</span>
              </button>
            )}
          </div>
        )} */}

        {/* Mobile Toggle */}
        <div className="md:hidden flex items-center gap-2">
          {/* {onReplayCurtain && (
            <button
              type="button"
              onClick={onReplayCurtain}
              aria-label="Replay curtain animation"
              className="p-2 text-[#e5c158] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )} */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="p-2 bg-transparent text-[#F1EDE4] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 surface-concrete px-6 py-6 flex flex-col gap-5">
          <a
            href="#projects"
            onClick={() => setMobileMenuOpen(false)}
            className="text-base font-display text-[#F1EDE4] hover:text-[#C4C0B6]"
          >
            Projects
          </a>
          <a
            href="#thank-you"
            onClick={() => setMobileMenuOpen(false)}
            className="text-base font-display text-[#F1EDE4] hover:text-[#C4C0B6]"
          >
            Thank You
          </a>
          {/* {onReplayCurtain && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onReplayCurtain();
              }}
              className="inline-flex items-center gap-2 text-sm font-mono-tabular uppercase tracking-wider text-[#e5c158] text-left cursor-pointer pt-2 border-t border-[#F1EDE4]/10"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Replay Curtain</span>
            </button>
          )} */}
        </div>
      )}
    </header>
  );
};
