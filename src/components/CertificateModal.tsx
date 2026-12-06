import { useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { X, ArrowUpRight } from 'lucide-react';
import type { CertificateItem } from '../data/portfolioData';

interface CertificateModalProps {
  certificate: CertificateItem | null;
  onClose: () => void;
}

export function CertificateModal({ certificate, onClose }: CertificateModalProps) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!certificate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [certificate, onClose]);

  return (
    <AnimatePresence>
      {certificate && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-cert-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <motion.div
            key={certificate.id}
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
            className="glass-card-gold relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-6 text-[#0A0A0F] sm:p-8 dark:text-[#F5F5F7]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close certificate viewer"
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-lg border border-black/10 text-zinc-600 transition-colors hover:border-[#9E780E] hover:text-[#9E780E] dark:border-white/10 dark:text-zinc-300 dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37]"
            >
              <X className="h-5 w-5" />
            </button>

            <p className="font-mono text-xs uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
              {certificate.category} · {certificate.date}
            </p>
            <h3
              id="modal-cert-title"
              className="mt-2 pr-12 text-xl font-bold tracking-tight sm:text-2xl"
            >
              {certificate.title}
            </h3>
            <p className="mt-1 text-sm font-medium text-zinc-600 dark:text-zinc-400">
              {certificate.issuer}
              {certificate.credentialId ? ` · ${certificate.credentialId}` : ''}
            </p>

            <div className="mt-5 overflow-hidden rounded-xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#0B0C11]">
              {certificate.fileType === 'image' ? (
                <img
                  src={certificate.fileUrl}
                  alt={certificate.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[60vh] w-full object-contain"
                />
              ) : (
                <iframe
                  src={`${certificate.fileUrl}#toolbar=0&navpanes=0`}
                  title={certificate.title}
                  className="h-[55vh] w-full border-0 bg-white"
                />
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {certificate.description}
            </p>

            <div className="mt-5 flex justify-end">
              <a
                href={certificate.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0A0A0F] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-[#D4AF37] dark:text-[#07070A] dark:hover:bg-[#E7C86E]"
              >
                <span>Open Full Document</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
