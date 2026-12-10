import React from 'react';
import { Student } from '../types';
import {
  Sparkles,
  Github,
  Award,
  User,
  Users,
  CheckCircle2,
  X,
} from 'lucide-react';
import { StudentMonogram } from './StudentMonogram';
import { getCached3DProjectImage, request3DProjectImage } from '../three/showcaseFallback3D';
import { MemberPortraitCard } from './MemberPortraitCard';

interface ProjectDetailModalProps {
  student: Student | null;
  onClose: () => void;
  aiSummaries: Record<string, string>;
  aiImages: Record<string, string>;
  onSaveAiSummary: (studentId: string, summary: string) => void;
  onSaveAiImage: (studentId: string, imageUrl: string) => void;
  onTrackEvent?: (eventType: 'aiGenerate') => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  student,
  onClose,
  aiSummaries,
  aiImages,
}) => {
  if (!student) return null;

  const teamList = student.project.teamMembers ?? [];
  const hasTeamMembers = teamList.length > 0;
  const fallback3DUrl =
    !aiImages[student.id] && !student.project.imageUrl
      ? (getCached3DProjectImage(student.id) ?? request3DProjectImage(student.id, true))?.dataUrl
      : '';
  const mediaSrc = aiImages[student.id] || student.project.imageUrl || fallback3DUrl || '';
  const hasCitation = Boolean(aiSummaries[student.id] || student.project.aiSummary);
  const hasTech = student.project.technologies.length > 0;
  const hasHonorsOrPlans = student.honors.length > 0 || Boolean(student.futurePlans);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0e100f]/90 backdrop-blur-md"
    >
      <div className="relative w-full max-w-3xl rounded-2xl bg-[#0e100f]/40 backdrop-blur-3xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-[0_24px_80px_rgba(0,0,0,0.85)] border border-white/10">
        <button
          onClick={onClose}
          aria-label="Close project details"
          className="absolute top-6 right-6 p-2 rounded-full bg-white/5 hover:bg-white/15 text-[#fffce1] hover:text-[#d4af37] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="mb-6 pr-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm uppercase tracking-wider font-semibold mb-1.5 text-[#e5c158]">
              <span>{student.project.showcaseCategory || student.project.category}</span>
              {student.project.status && (
                <>
                  <span className="text-white/40" aria-hidden="true">·</span>
                  <span className="text-[#38bdf8]">{student.project.status}</span>
                </>
              )}
            </div>
            <h3
              id="modal-project-title"
              className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-1"
            >
              {student.project.title}
            </h3>
            {hasTeamMembers ? (
              <p className="text-sm text-[#cbd5e1] mt-1.5 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
                <span>
                  Lead Innovator: <span className="text-white font-semibold">{student.name}</span>
                </span>
              </p>
            ) : student.rollNumber ? (
              <p className="text-sm text-[#e5e2d5] mt-1.5">
                Engineered by <span className="text-white font-semibold">{student.name}</span>
              </p>
            ) : null}
          </div>
        </div>

        {/* Project Visual Preview - Compressed smaller size */}
        <div className="relative aspect-[16/9] max-h-52 w-full rounded-xl overflow-hidden mb-6 bg-[#0e100f] shadow-lg">
          {mediaSrc ? (
            <img
              src={mediaSrc}
              alt={`${student.project.title} visual preview`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full flex flex-col justify-between p-4"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(56,189,248,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.08) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            >
              <div className="flex items-center justify-between text-xs font-mono-tabular uppercase tracking-[0.2em]">
                <span className="text-[#38bdf8]">
                  {student.project.showcaseCategory || student.project.category} Showcase
                </span>
                {student.project.status && (
                  <span className="text-[#e5c158]">{student.project.status}</span>
                )}
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-white mb-1">
                  {student.project.title}
                </p>
                <p className="text-xs text-[#94a3b8]">
                  Exhibition record active.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Overview & Optional Verified Details */}
        <div className="space-y-6 mb-6">
          <div>
            <h4 className="text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-[#e5c158] mb-2">
              Project Overview
            </h4>
            <p className="text-[#f5f3e7] text-sm sm:text-base leading-relaxed font-normal">
              {student.project.description}
            </p>
          </div>

          {hasTeamMembers && (
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <h4 className="text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-[#e5c158]">
                  Team Members
                </h4>
                {teamList.length > 4 && (
                  <span className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#94a3b8]">
                    Scroll horizontally →
                  </span>
                )}
              </div>
              <div
                className={
                  teamList.length > 4
                    ? 'flex items-center gap-3.5 overflow-x-auto scroll-smooth py-2 px-1 team-members-scroll'
                    : 'flex flex-wrap items-center gap-3.5'
                }
              >
                {teamList.map((member, mIdx) => (
                  <MemberPortraitCard
                    key={member}
                    name={member}
                    index={mIdx}
                    size="modal"
                  />
                ))}
              </div>
            </div>
          )}

          {(hasCitation || student.rollNumber) && (
            <div className="p-4 rounded-xl bg-white/[0.03] backdrop-blur-xl">
              <div className="flex items-center gap-2 text-[#e5c158] font-semibold text-xs uppercase tracking-wider mb-2">
                <Sparkles className="w-4 h-4" />
                Convocation Honor Citation
              </div>
              <p className="text-sm text-white italic leading-relaxed">
                "{aiSummaries[student.id] || student.project.aiSummary}"
              </p>
            </div>
          )}

          {hasTech && (
            <div>
              <h4 className="text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-[#e5c158] mb-2">
                Technology Stack
              </h4>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm font-mono-tabular text-[#f5f3e7]">
                {student.project.technologies.map((tech, idx) => (
                  <React.Fragment key={tech}>
                    {idx > 0 && <span className="text-white/30" aria-hidden="true">·</span>}
                    <span className="hover:text-[#e5c158] transition-colors">{tech}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {hasHonorsOrPlans && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {student.honors.length > 0 && (
                <div className="p-4 rounded-2xl bg-white/[0.03] backdrop-blur-xl">
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-[#e5c158] mb-2 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5" />
                    Academic Honors
                  </h5>
                  <ul className="text-xs text-[#f5f3e7] space-y-1.5">
                    {student.honors.map((h) => (
                      <li key={h} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#e5c158] shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {student.futurePlans && (
                <div className="p-4 rounded-2xl bg-white/[0.03] backdrop-blur-xl">
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-[#e5c158] mb-2 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    Post-Graduation Trajectory
                  </h5>
                  <p className="text-xs text-[#f5f3e7] leading-relaxed">
                    {student.futurePlans}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer (Source Code Link only; close via top X or click outside) */}
        {student.project.githubUrl && (
          <div className="flex items-center justify-start pt-4 border-t border-white/10">
            <a
              href={student.project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 bg-transparent text-white hover:text-[#e5c158] font-semibold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors"
            >
              <Github className="w-4 h-4" />
              Source Code
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
