import { useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { X, ArrowUpRight, Clock, Github } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';
import { ProjectVisual } from './ProjectVisual';
import { estimateReadingTime } from '../utils/readingTime';
import type { GitHubActionStatus } from '../utils/githubActions';
import { GitHubActionBadge } from './GitHubActionBadge';

interface ProjectModalProps {
  project: ProjectItem | null;
  actionStatus?: GitHubActionStatus;
  actionLoading?: boolean;
  onClose: () => void;
}

export function ProjectModal({
  project,
  actionStatus,
  actionLoading = false,
  onClose,
}: ProjectModalProps) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <motion.div
            key={project.id}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 28 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: prefersReduced ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] },
            }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: 16,
                    transition: { duration: 0.22, ease: [0.4, 0, 1, 1] },
                  }
            }
            onClick={(e) => e.stopPropagation()}
            className="glass-card-gold relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 text-[#0A0A0F] sm:p-8 dark:text-[#F5F5F7]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-lg border border-black/10 text-zinc-600 transition-colors hover:border-[#9E780E] hover:text-[#9E780E] dark:border-white/10 dark:text-zinc-300 dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37]"
            >
              <X className="h-5 w-5" />
            </button>

            {(() => {
              const readingTime = estimateReadingTime(
                project.title,
                project.subtitle,
                project.summary,
                project.problem,
                project.approach,
                project.outcome
              );
              return (
                <div className="flex flex-wrap items-center justify-between gap-2 pr-12">
                  <p className="font-mono text-xs uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                    {project.categoryLabel}
                  </p>
                  <span
                    aria-label={readingTime.ariaLabel}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400"
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {readingTime.label} · {readingTime.wordCount} words
                    </span>
                  </span>
                </div>
              );
            })()}
            <h3
              id="modal-project-title"
              className="mt-2 pr-12 text-2xl font-bold tracking-tight sm:text-3xl"
            >
              {project.title}
            </h3>
            <p className="mt-1 text-sm font-medium text-zinc-600 dark:text-zinc-400">
              {project.subtitle}
            </p>

            <div className="mt-5">
              <ProjectVisual type={project.visualType} />
            </div>

            <div className="mt-6 space-y-4 text-sm leading-relaxed">
              <div>
                <h4 className="font-mono text-xs uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                  Problem
                </h4>
                <p className="mt-1 text-zinc-700 dark:text-zinc-300">{project.problem}</p>
              </div>
              <div className="border-t border-black/10 pt-4 dark:border-white/10">
                <h4 className="font-mono text-xs uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                  Engineering Approach
                </h4>
                <p className="mt-1 text-zinc-700 dark:text-zinc-300">{project.approach}</p>
              </div>
              <div className="border-t border-black/10 pt-4 dark:border-white/10">
                <h4 className="font-mono text-xs uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                  Outcome
                </h4>
                <p className="mt-1 text-zinc-700 dark:text-zinc-300">{project.outcome}</p>
              </div>
            </div>

            <div className="mt-6 border-t border-black/10 pt-4 dark:border-white/10">
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                {project.techStack.join(' · ')}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0A0A0F] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-[#D4AF37] dark:text-[#0A0A0F] dark:hover:bg-[#E7C86E]"
                >
                  <Github className="h-4 w-4" />
                  <span>View on GitHub</span>
                </a>
              )}
              {project.paperUrl && (
                <a
                  href={project.paperUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-black/15 px-4 py-2.5 text-sm font-medium text-[#0A0A0F] transition-colors hover:border-[#9E780E] hover:text-[#9E780E] dark:border-white/15 dark:text-white dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37]"
                >
                  <span>Read IEEE Xplore Paper</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
              {project.githubUrl && (actionStatus || actionLoading) && (
                <GitHubActionBadge
                  status={actionStatus}
                  loading={actionLoading}
                  variant="modal"
                />
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
