import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { SegmentedControl } from 'glisse';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { CLASS_STUDENTS } from '../data/classData';
import { LineByLineReveal } from './ScrollMotionPrimitives';

const DEMO_STAGES = [
  {
    index: '01',
    title: 'Formal Specification & Architecture',
    summary:
      'Every team validates distributed protocols, cryptographic invariants, and hardware kinematics in simulation before committing production code.',
    bullets: [
      'Zero-knowledge proof & formal model verification',
      'Deterministic multi-agent edge mesh topology',
    ],
    codeHeader: 'protocol_spec.rs',
    codeLines: [
      'pub fn verify_edge_proof(proof: &ZkProof, root: [u8; 32]) -> bool {',
      '    let curve = Bls12_381::pairing_engine();',
      '    curve.verify_aggregated(proof.commitments(), &root)',
      '}',
    ],
  },
  {
    index: '02',
    title: 'Distributed Training & Simulation',
    summary:
      'Models and control policies train across multi-GPU clusters with real-time telemetry, mixed precision kernels, and physics validation.',
    bullets: [
      'Mixed-precision BF16 cluster orchestration',
      'Hardware-in-the-loop LiDAR & enzyme diffusion validation',
    ],
    codeHeader: 'trainer_kernel.py',
    codeLines: [
      'trainer = DistributedPolicyTrainer(precision="bf16")',
      'for epoch in range(120):',
      '    loss = trainer.step(batch, gradient_clip=1.0)',
      '    telemetry.record_convergence(epoch, loss)',
    ],
  },
  {
    index: '03',
    title: 'Convocation Showcase & Production Rollout',
    summary:
      'Completed systems are benchmarked, audited, and published as open-source artifacts ready for industry deployment and academic review.',
    bullets: [
      'Comprehensive security & accessibility auditing',
      'Live edge deployment with reproducible benchmarks',
    ],
    codeHeader: 'release_manifest.yaml',
    codeLines: [
      'apiVersion: apex.edu/v2026',
      'kind: ConvocationArtifact',
      'spec:',
      '  verifiedBenchmarks: 24/24 Passing',
    ],
  },
];

export const ScrollTriggeredDemo: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedStudentIdx, setSelectedStudentIdx] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const stage = DEMO_STAGES[activeIndex];
  const currentStudent = CLASS_STUDENTS[selectedStudentIdx];

  return (
    <section id="scroll-demo" className="relative py-14 px-6 sm:px-10 lg:px-14 max-w-[1400px] mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
        <LineByLineReveal
          as="h2"
          lines={['From First Principle to Live Deployment']}
          className="text-[clamp(2rem,4vw,3.5rem)] font-bold leading-[1.06] tracking-[-0.025em] max-w-3xl"
        />

        {/* Glisse Liquid Glass Stage Switcher */}
        <div className="layer-tag shrink-0">
          <SegmentedControl
            aria-label="Engineering workflow stage"
            size="sm"
            value={String(activeIndex)}
            onValueChange={(val) => setActiveIndex(Number(val))}
            style={{ '--lg-tab-width': '96px' } as React.CSSProperties}
            items={DEMO_STAGES.map((st, idx) => ({
              value: String(idx),
              label: `${st.index} Stage`,
            }))}
          />
        </div>
      </div>

      {/* Static Stage Viewport */}
      <div className="liquid-glass-elevated">
        <div className="w-full h-0.5 bg-[#59666D]/25 mb-8">
          <div
            style={{ width: `${((activeIndex + 1) / DEMO_STAGES.length) * 100}%` }}
            className="h-full bg-[#F1EDE4] transition-all duration-300"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div key={`stage-copy-${activeIndex}`} className="lg:col-span-6 space-y-5">
            <div className="parallax-title overflow-hidden">
              <motion.h3
                initial={prefersReducedMotion ? false : { y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{
                  y: { duration: 0.72, ease: [0.16, 1, 0.3, 1] },
                  opacity: { duration: 0.4, ease: 'easeOut' },
                }}
                className="relative font-display text-2xl sm:text-3xl font-bold leading-[1.2]"
              >
                <span className="block text-[#59666D] [text-shadow:none] select-none">
                  {stage.title}
                </span>
                <motion.span
                  aria-hidden="true"
                  initial={
                    prefersReducedMotion ? false : { clipPath: 'inset(0% 100% 0% 0%)' }
                  }
                  animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                  transition={{ duration: 1.05, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 block text-[#F1EDE4]"
                >
                  {stage.title}
                </motion.span>
              </motion.h3>
            </div>

            <motion.p
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 16, clipPath: 'inset(0% 0% 100% 0%)' }
              }
              animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' }}
              transition={{ duration: 0.6, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-lg text-[#C4C0B6] leading-[1.65]"
            >
              {stage.summary}
            </motion.p>

            <ul className="space-y-3 text-sm sm:text-base text-[#F1EDE4] pt-1">
              {stage.bullets.map((b, bIdx) => (
                <motion.li
                  key={b}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, x: -14, clipPath: 'inset(0% 100% 0% 0%)' }
                  }
                  animate={{ opacity: 1, x: 0, clipPath: 'inset(0% 0% 0% 0%)' }}
                  transition={{ duration: 0.55, delay: 0.2 + bIdx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center gap-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#F1EDE4] shrink-0" />
                  <span>{b}</span>
                </motion.li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="layer-tag flex items-center gap-6 overflow-x-auto pb-1">
              {CLASS_STUDENTS.slice(0, 4).map((st, sIdx) => (
                <button
                  key={st.id}
                  onClick={() => setSelectedStudentIdx(sIdx)}
                  className={`pb-1 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b ${
                    selectedStudentIdx === sIdx
                      ? 'border-[#F1EDE4] text-[#F1EDE4] font-semibold'
                      : 'border-transparent text-[#C4C0B6] hover:text-[#F1EDE4]'
                  }`}
                >
                  {st.project.title.split(':')[0]}
                </button>
              ))}
            </div>

            <div key={`stage-code-${activeIndex}-${selectedStudentIdx}`} className="bg-transparent py-2 font-mono-tabular text-xs sm:text-sm leading-relaxed">
              <motion.div
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, x: -12, clipPath: 'inset(0% 100% 0% 0%)' }
                }
                animate={{ opacity: 1, x: 0, clipPath: 'inset(0% 0% 0% 0%)' }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center justify-between text-[#C4C0B6] pb-3 mb-2"
              >
                <span>{stage.codeHeader}</span>
                <span className="text-[#F1EDE4]">{currentStudent.project.category}</span>
              </motion.div>
              {stage.codeLines.map((line, lIdx) => (
                <motion.div
                  key={lIdx}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, x: -10, clipPath: 'inset(0% 100% 0% 0%)' }
                  }
                  animate={{ opacity: 1, x: 0, clipPath: 'inset(0% 0% 0% 0%)' }}
                  transition={{ duration: 0.48, delay: 0.08 + lIdx * 0.055, ease: [0.16, 1, 0.3, 1] }}
                  className="text-[#F1EDE4] whitespace-pre-wrap"
                >
                  <span className="text-[#59666D] mr-4 select-none">{lIdx + 1}</span>
                  {line}
                </motion.div>
              ))}
              <div className="mt-5 pt-2 flex items-center justify-end">
                <a
                  href="#projects"
                  className="text-xs uppercase tracking-wider text-[#F1EDE4] hover:text-[#C4C0B6] flex items-center gap-1.5"
                >
                  Full Specs <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
