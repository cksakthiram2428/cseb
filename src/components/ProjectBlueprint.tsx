import React from 'react';
import { Student } from '../types';

interface ProjectBlueprintProps {
  student: Student;
  className?: string;
}

export const ProjectBlueprint: React.FC<ProjectBlueprintProps> = ({
  student,
  className = '',
}) => {
  return (
    <div
      className={`relative w-full h-full surface-concrete-elevated p-4 flex flex-col justify-between overflow-hidden border border-[#F1EDE4]/15 ${className}`}
    >
      {/* Subtle cotton paper architectural schematic lines with 1 sparing terracotta subject node */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
        viewBox="0 0 400 240"
        fill="none"
      >
        <path d="M0 60 H400 M0 120 H400 M0 180 H400" stroke="#59666D" strokeWidth="0.6" strokeDasharray="3 5" />
        <path d="M80 0 V240 M200 0 V240 M320 0 V240" stroke="#59666D" strokeWidth="0.5" strokeDasharray="3 5" />
        <circle cx="80" cy="120" r="18" stroke="#F1EDE4" strokeWidth="1.2" />
        <circle cx="200" cy="60" r="14" stroke="#E05336" strokeWidth="1.4" />
        <circle cx="200" cy="180" r="14" stroke="#C4C0B6" strokeWidth="1.2" />
        <circle cx="320" cy="120" r="20" stroke="#F1EDE4" strokeWidth="1.4" />
        <path d="M98 120 L186 60 M98 120 L186 180 M214 60 L300 120 M214 180 L300 120" stroke="#F1EDE4" strokeWidth="1" />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className="font-mono-tabular text-xs uppercase tracking-wider text-[#F1EDE4]">
          Architecture Schematic
        </span>
        <span className="font-mono-tabular text-xs text-[#C4C0B6]">
          {student.project.category}
        </span>
      </div>

      <div className="relative z-10 space-y-2 my-auto py-2">
        <p className="font-mono-tabular text-xs sm:text-sm text-[#F1EDE4] font-medium">
          {student.project.metrics}
        </p>
        <p className="text-xs sm:text-sm text-[#C4C0B6] line-clamp-2 leading-relaxed">
          {student.project.tagline}
        </p>
      </div>

      <div className="relative z-10 flex flex-wrap gap-x-4 gap-y-1 font-mono-tabular text-xs text-[#C4C0B6]">
        {student.project.technologies.slice(0, 4).map((tech) => (
          <span key={tech}>{tech}</span>
        ))}
      </div>
    </div>
  );
};
