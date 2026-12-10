import React from 'react';
import { CLASS_STUDENTS } from '../data/classData';
import { Student } from '../types';
import { Github, ArrowUpRight } from 'lucide-react';
import { LineByLineReveal, LinearLightText } from './ScrollMotionPrimitives';
import { StudentMonogram } from './StudentMonogram';

interface ArcCardProps {
  student: Student;
  onSelectStudent?: (student: Student) => void;
}

const ArcCard: React.FC<ArcCardProps> = ({
  student,
  onSelectStudent,
}) => {
  return (
    <article className="liquid-glass flex flex-col justify-between h-full">
      <div>
        <p className="layer-tag text-xs uppercase tracking-wider text-[#e5c158] font-medium mb-2">
          {student.project.category}
        </p>

        <LinearLightText
          as="h3"
          className="layer-title font-display text-2xl font-bold leading-snug mb-2"
        >
          {student.project.title}
        </LinearLightText>

        <p className="layer-body text-sm sm:text-base text-[#f5f3e7] mb-4 line-clamp-2 leading-relaxed">
          {student.project.tagline}
        </p>

        <div className="relative h-24 sm:h-28 rounded-xl overflow-hidden mb-4 bg-transparent">
          <img
            src={student.project.imageUrl}
            alt={`${student.project.title} showcase render`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="layer-meta pt-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <StudentMonogram name={student.name} size="sm" />
          <span className="text-sm font-medium text-white">{student.name}</span>
        </div>
        <div className="flex items-center gap-2">
          {onSelectStudent && (
            <button
              onClick={() => onSelectStudent(student)}
              className="px-2 py-1 bg-transparent text-[#d4af37] hover:text-[#fffce1] text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
            >
              Inspect <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
          <a
            href={student.project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${student.project.title} GitHub repository`}
            className="p-1.5 bg-transparent hover:text-[#d4af37] text-[#fffce1] transition-colors"
          >
            <Github className="w-4 h-4" />
          </a>
        </div>
      </div>
    </article>
  );
};

interface CardArcCarouselProps {
  onSelectStudent?: (student: Student) => void;
}

export const CardArcCarousel: React.FC<CardArcCarouselProps> = ({ onSelectStudent }) => {
  return (
    <section className="relative py-8 px-6 lg:px-10 max-w-7xl mx-auto">
      <div className="mb-8">
        <p className="parallax-header layer-tag text-xs uppercase tracking-[0.2em] text-[#d4af37] font-medium mb-3">
          Cohort Highlights
        </p>
        <LineByLineReveal
          as="h2"
          lines={['Class of 2026 Innovation Arc']}
          className="text-4xl sm:text-6xl lg:text-[4.25rem] font-bold leading-[1.02] tracking-tight"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {CLASS_STUDENTS.map((student) => (
          <ArcCard
            key={student.id}
            student={student}
            onSelectStudent={onSelectStudent}
          />
        ))}
      </div>
    </section>
  );
};
