import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Download, ExternalLink, Mail, MapPin, Printer, X } from 'lucide-react';
import {
  CV_SOFT_SKILLS,
  EDUCATION_RECORDS,
  SKILL_GROUPS,
  SOCIAL_LINKS,
  type AchievementItem,
  type CertificateItem,
  type ProjectItem,
  type TimelineItem,
} from '../data/portfolioData';
import { downloadModelCvPdf } from '../utils/cvGenerator';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: ProjectItem[];
  experiences: TimelineItem[];
  achievements: AchievementItem[];
  certificates: CertificateItem[];
}

export function CvModal({
  isOpen,
  onClose,
  projects,
  experiences,
  achievements,
  certificates,
}: CvModalProps) {
  const prefersReduced = useReducedMotion();
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const handleDownloadPdf = () => {
    downloadModelCvPdf({ projects, experiences, achievements, certificates });
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2400);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="model-cv-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.2 }}
          onClick={onClose}
          className="cv-print-root fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: prefersReduced ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="cv-modal-shell glass-card-gold relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl"
          >
            {/* Modal Toolbar */}
            <div className="cv-no-print flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-[#FAF9F5]/95 px-5 py-4 dark:border-white/10 dark:bg-[#0D0E14]/95">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-[#9E780E] dark:text-[#D4AF37]">
                  Model CV · ATS-Ready Resume
                </p>
                <h2 id="model-cv-title" className="font-display text-lg font-bold tracking-tight">
                  A. Adithyan — Curriculum Vitae
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0A0A0F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-[#D4AF37] dark:text-[#07070A] dark:hover:bg-[#E7C86E]"
                >
                  {downloaded ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Downloaded PDF</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5" />
                      <span>Download PDF</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-black/15 px-3.5 py-2 text-xs font-semibold text-[#0A0A0F] transition-colors hover:border-[#9E780E] dark:border-white/15 dark:text-white dark:hover:border-[#D4AF37]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close CV preview"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 text-zinc-600 transition-colors hover:border-[#9E780E] hover:text-[#9E780E] dark:border-white/10 dark:text-zinc-300 dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Clean Paper CV Sheet */}
            <div className="cv-sheet-scroll overflow-y-auto bg-zinc-100/80 p-4 sm:p-8 dark:bg-[#07070A]">
              <article className="cv-paper mx-auto max-w-3xl rounded-xl border border-black/10 bg-white p-7 text-zinc-900 shadow-xl sm:p-10">
                {/* CV Header */}
                <header className="border-b-2 border-[#D4AF37] pb-5">
                  <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950">
                    A. Adithyan
                  </h1>
                  <p className="mt-1 font-display text-sm font-semibold text-[#9E780E]">
                    AI / ML Developer · IEEE Xplore Researcher · Co-founder &amp; Technical Head,
                    12codes
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#9E780E]" />
                      Kerala, India
                    </span>
                    <a
                      href="mailto:aadithyan758@gmail.com"
                      className="inline-flex items-center gap-1 hover:text-zinc-950 hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#9E780E]" />
                      aadithyan758@gmail.com
                    </a>
                    {SOCIAL_LINKS.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-zinc-950 hover:underline"
                      >
                        <span>
                          {link.label}: {link.handle}
                        </span>
                        <ExternalLink className="h-3 w-3 opacity-60" />
                      </a>
                    ))}
                  </div>
                </header>

                {/* Profile */}
                <section className="mt-5">
                  <h2 className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#9E780E]">
                    Executive Profile
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-700 sm:text-[13px]">
                    Computer Science graduate (BCA, 8.72 CGPA, Amrita School of Computing) pursuing
                    an MCA at LEAD College Autonomous. Completed a 9-month Machine Learning
                    internship at Amrita Center for Wireless Networks &amp; Applications culminating
                    in a peer-reviewed IEEE Xplore publication on web-based disaster detection and
                    SVM-driven impact prediction (validated on the 2024 Wayanad landslide).
                    Co-founder &amp; Technical Head at 12codes, architecting dependable ML models,
                    offline TinyML applications, and production full-stack software.
                  </p>
                </section>

                {/* Education */}
                <section className="mt-5 border-t border-zinc-200 pt-4">
                  <h2 className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#9E780E]">
                    Education
                  </h2>
                  <div className="mt-2.5 space-y-3">
                    {EDUCATION_RECORDS.map((edu) => (
                      <div key={edu.degree} className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-zinc-950">
                            {edu.degree} — <span className="font-semibold">{edu.institution}</span>
                          </p>
                          <p className="text-xs text-zinc-600">
                            {edu.location} · {edu.detail}
                          </p>
                        </div>
                        <span className="font-mono text-xs font-medium text-[#9E780E]">
                          {edu.period}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Experience */}
                <section className="mt-5 border-t border-zinc-200 pt-4">
                  <h2 className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#9E780E]">
                    Experience
                  </h2>
                  <div className="mt-2.5 space-y-3.5">
                    {experiences.map((exp) => (
                      <div key={exp.id}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-sm font-bold text-zinc-950">
                            {exp.role}{' '}
                            <span className="font-semibold text-zinc-700">· {exp.organization}</span>
                          </p>
                          <span className="font-mono text-xs font-medium text-[#9E780E]">
                            {exp.period}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-500">{exp.location}</p>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-700">
                          {exp.description}
                        </p>
                        {exp.highlight && (
                          <p className="mt-1 text-xs font-semibold text-[#9E780E]">
                            Outcome: {exp.highlight}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>

                {/* Technical & Soft Skills */}
                <section className="mt-5 border-t border-zinc-200 pt-4">
                  <h2 className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#9E780E]">
                    Technical &amp; Soft Skills
                  </h2>
                  <div className="mt-2 space-y-1.5 text-xs text-zinc-700">
                    {SKILL_GROUPS.map((group) => (
                      <p key={group.id}>
                        <strong className="text-zinc-950">{group.label}:</strong>{' '}
                        {group.skills.map((s) => s.name).join(' · ')}
                      </p>
                    ))}
                    <p>
                      <strong className="text-zinc-950">Soft Skills:</strong>{' '}
                      {CV_SOFT_SKILLS.join(' · ')}
                    </p>
                  </div>
                </section>

                {/* Selected Projects */}
                <section className="mt-5 border-t border-zinc-200 pt-4">
                  <h2 className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#9E780E]">
                    Selected Projects
                  </h2>
                  <div className="mt-2.5 space-y-3">
                    {projects.map((proj) => (
                      <div key={proj.id}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-sm font-bold text-zinc-950">
                            {proj.title}{' '}
                            <span className="font-normal text-zinc-600">— {proj.subtitle}</span>
                          </p>
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-zinc-700">
                          {proj.summary} {proj.outcome}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                          Stack: {proj.techStack.join(', ')}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Publications & Achievements */}
                <section className="mt-5 border-t border-zinc-200 pt-4">
                  <h2 className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#9E780E]">
                    Publications &amp; Achievements
                  </h2>
                  <ul className="mt-2 space-y-2 text-xs text-zinc-700">
                    {achievements.map((ach) => (
                      <li key={ach.id}>
                        <p className="font-semibold text-zinc-950">
                          {ach.title} — {ach.issuer} ({ach.date})
                          {ach.documentId ? ` · ${ach.documentId}` : ''}
                        </p>
                        <p className="mt-0.5 text-zinc-600">{ach.description}</p>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Certifications */}
                <section className="mt-5 border-t border-zinc-200 pt-4">
                  <h2 className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#9E780E]">
                    Verified Certifications
                  </h2>
                  <ul className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-zinc-700 sm:grid-cols-2">
                    {certificates.map((cert) => (
                      <li key={cert.id}>
                        <span className="font-semibold text-zinc-950">{cert.title}</span>
                        <span className="text-zinc-600">
                          {' '}
                          · {cert.issuer} ({cert.date})
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              </article>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
