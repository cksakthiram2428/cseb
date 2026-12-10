import React from 'react';

interface StudentMonogramProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StudentMonogram: React.FC<StudentMonogramProps> = ({ name, size = 'md' }) => {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sizeClass =
    size === 'lg'
      ? 'w-28 h-28 sm:w-36 sm:h-36 text-3xl sm:text-4xl rounded-sm'
      : size === 'md'
      ? 'w-14 h-14 text-base rounded-sm'
      : 'w-10 h-10 text-xs rounded-sm';

  return (
    <div
      aria-label={`${name} monogram`}
      className={`${sizeClass} shrink-0 flex items-center justify-center font-display font-bold tracking-wider text-[#F1EDE4] border border-[#F1EDE4]/20 surface-concrete-elevated select-none`}
    >
      {initials}
    </div>
  );
};
