import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer
      aria-label="Copyrights"
      className="relative z-20 border-t border-[#fffce1]/12 bg-[#0a0c0b]/95 backdrop-blur-md py-6 px-6 sm:px-10 lg:px-14"
    >
      <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#C4C0B6] text-center sm:text-left">
        <p>
          © {new Date().getFullYear()} Hindusthan Institute of Technology · Department of Computer Science and Engineering (CSE-B). All Rights Reserved.
        </p>
        <p className="font-mono-tabular uppercase tracking-[0.18em] text-[11px] text-[#e0b536] shrink-0">
          NEXORA · Career LaunchPad
        </p>
      </div>
    </footer>
  );
};
