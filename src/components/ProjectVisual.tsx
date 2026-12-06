import type { ProjectItem } from '../data/portfolioData';

interface ProjectVisualProps {
  type: ProjectItem['visualType'];
}

export function ProjectVisual({ type }: ProjectVisualProps) {
  if (type === 'swasthscribe') {
    return (
      <div className="relative flex h-44 w-full items-center justify-between gap-4 overflow-hidden rounded-xl border border-black/10 bg-[#F2F0E8]/90 p-4 dark:border-white/10 dark:bg-[#0B0C11]">
        <div className="flex w-1/2 flex-col gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
            TCS AI HACKATHON · OFFLINE PHC
          </span>
          <div className="flex h-12 items-center gap-1">
            {[28, 52, 74, 40, 88, 60, 34, 78, 92, 48, 66, 32, 56, 70, 38].map((h, idx) => (
              <span
                key={idx}
                style={{ height: `${h}%` }}
                className="w-1.5 rounded-full bg-gradient-to-t from-[#9E780E]/50 to-[#9E780E] dark:from-[#D4AF37]/40 dark:to-[#E7C86E]"
              />
            ))}
          </div>
          <span className="text-[11px] text-[#52525B] dark:text-zinc-400">
            Zero-cloud on-device transcription
          </span>
        </div>

        <div className="flex w-1/2 flex-col gap-1.5 rounded-lg border border-black/10 bg-white/90 p-3 text-[11px] dark:border-white/10 dark:bg-[#14161F]">
          <div className="flex items-center justify-between font-mono text-[10px] text-[#9E780E] dark:text-[#D4AF37]">
            <span>CLINICAL SOAP</span>
            <span>EDGE</span>
          </div>
          <div className="h-1.5 w-4/5 rounded bg-black/15 dark:bg-white/20" />
          <div className="h-1.5 w-full rounded bg-black/10 dark:bg-white/12" />
          <div className="h-1.5 w-2/3 rounded bg-black/10 dark:bg-white/12" />
          <div className="mt-1 flex items-center justify-between border-t border-black/10 pt-1.5 font-mono text-[10px] text-zinc-500 dark:border-white/10 dark:text-zinc-400">
            <span>Rx Struct</span>
            <span>On-Device</span>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'noteflow') {
    return (
      <div className="relative flex h-44 w-full flex-col justify-between overflow-hidden rounded-xl border border-black/10 bg-[#F2F0E8]/90 p-4 dark:border-white/10 dark:bg-[#0B0C11]">
        <div className="flex items-center justify-between font-mono text-[10px] text-[#9E780E] dark:text-[#D4AF37]">
          <span>WHISPER + EASYOCR PIPELINE</span>
          <span>00:14:32</span>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-lg border border-black/10 bg-white/80 p-2.5 dark:border-white/10 dark:bg-[#14161F]">
            <div className="mb-1.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
              01. Audio
            </div>
            <div className="flex h-7 items-end gap-0.5">
              {[40, 80, 55, 95, 60, 75, 45, 85].map((v, i) => (
                <span
                  key={i}
                  style={{ height: `${v}%` }}
                  className="w-1 flex-1 rounded-sm bg-[#9E780E]/70 dark:bg-[#D4AF37]/75"
                />
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-black/10 bg-white/80 p-2.5 dark:border-white/10 dark:bg-[#14161F]">
            <div className="mb-1.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
              02. Slides
            </div>
            <div className="space-y-1.5">
              <div className="h-2 w-full rounded bg-black/15 dark:bg-white/20" />
              <div className="h-2 w-3/4 rounded bg-[#9E780E]/40 dark:bg-[#D4AF37]/40" />
              <div className="h-2 w-5/6 rounded bg-black/10 dark:bg-white/10" />
            </div>
          </div>
          <div className="rounded-lg border border-black/10 bg-white/80 p-2.5 dark:border-white/10 dark:bg-[#14161F]">
            <div className="mb-1.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
              03. Notes
            </div>
            <div className="space-y-1.5">
              <div className="h-2 w-4/5 rounded bg-black/15 dark:bg-white/20" />
              <div className="h-2 w-full rounded bg-black/10 dark:bg-white/12" />
              <div className="h-2 w-2/3 rounded bg-[#9E780E]/50 dark:bg-[#D4AF37]/50" />
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between text-[11px] text-zinc-600 dark:text-zinc-400">
          <span>Timestamped Slide OCR</span>
          <span className="font-mono text-[#9E780E] dark:text-[#D4AF37]">ReportLab PDF</span>
        </div>
      </div>
    );
  }

  if (type === 'marketing-ml') {
    return (
      <div className="relative flex h-44 w-full flex-col justify-between overflow-hidden rounded-xl border border-black/10 bg-[#F2F0E8]/90 p-4 dark:border-white/10 dark:bg-[#0B0C11]">
        <div className="flex items-center justify-between font-mono text-[10px] text-[#9E780E] dark:text-[#D4AF37]">
          <span>LOGISTIC REGRESSION · 3,000+ ROWS</span>
          <span className="tabular-nums">65% ACC</span>
        </div>

        <div className="grid grid-cols-12 items-center gap-3">
          {/* Sigmoid curve visual */}
          <svg
            viewBox="0 0 180 76"
            className="col-span-7 h-20 w-full text-[#9E780E] dark:text-[#D4AF37]"
            fill="none"
            aria-hidden="true"
          >
            <line x1="8" y1="68" x2="172" y2="68" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" />
            <line x1="8" y1="38" x2="172" y2="38" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="3 3" strokeWidth="1" />
            <path
              d="M10 64 C 55 64, 72 14, 170 12"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="90" cy="38" r="4" fill="currentColor" />
            <circle cx="132" cy="18" r="2.8" fill="currentColor" fillOpacity="0.65" />
            <circle cx="48" cy="58" r="2.8" fill="currentColor" fillOpacity="0.65" />
          </svg>

          <div className="col-span-5 space-y-1.5 rounded-lg border border-black/10 bg-white/85 p-2.5 font-mono text-[10px] dark:border-white/10 dark:bg-[#14161F]">
            <div className="flex justify-between">
              <span className="text-zinc-500 dark:text-zinc-400">Dataset</span>
              <span className="font-semibold text-[#0A0A0F] dark:text-white">3k+</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500 dark:text-zinc-400">Accuracy</span>
              <span className="font-semibold text-[#9E780E] dark:text-[#D4AF37]">65%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500 dark:text-zinc-400">Overfit</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Minimal</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-zinc-600 dark:text-zinc-400">
          <span>Low-Variance Generalization</span>
          <span className="font-mono">Binary Classifier</span>
        </div>
      </div>
    );
  }

  if (type === 'plant-leaf') {
    return (
      <div className="relative flex h-44 w-full flex-col justify-between overflow-hidden rounded-xl border border-black/10 bg-[#F2F0E8]/90 p-4 dark:border-white/10 dark:bg-[#0B0C11]">
        <div className="flex items-center justify-between font-mono text-[10px] text-[#9E780E] dark:text-[#D4AF37]">
          <span>KAGGLE VEGETABLE LEAF · CV</span>
          <span className="tabular-nums">85% ACC</span>
        </div>

        <div className="grid grid-cols-12 items-center gap-3">
          {/* Leaf contour scan graphic */}
          <svg
            viewBox="0 0 180 78"
            className="col-span-6 h-20 w-full text-[#9E780E] dark:text-[#D4AF37]"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M36 62 C 36 28, 76 12, 134 16 C 128 52, 86 68, 36 62 Z"
              stroke="currentColor"
              strokeWidth="1.8"
              fill="currentColor"
              fillOpacity="0.08"
            />
            <path
              d="M26 68 Q 76 42, 126 18"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M66 48 L 58 34 M 88 37 L 80 24 M 108 28 L 102 18 M 74 44 L 94 48 M 96 34 L 114 36"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <circle cx="96" cy="34" r="9" stroke="#10B981" strokeOpacity="0.7" strokeDasharray="3 2" strokeWidth="1.4" />
            <circle cx="96" cy="34" r="3" fill="#10B981" />
          </svg>

          <div className="col-span-6 space-y-1.5 rounded-lg border border-black/10 bg-white/85 p-2.5 font-mono text-[10px] dark:border-white/10 dark:bg-[#14161F]">
            <div className="flex justify-between">
              <span className="text-zinc-500 dark:text-zinc-400">Dataset</span>
              <span className="font-semibold text-[#0A0A0F] dark:text-white">Kaggle</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500 dark:text-zinc-400">Accuracy</span>
              <span className="font-semibold text-[#9E780E] dark:text-[#D4AF37]">85%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500 dark:text-zinc-400">Care Steps</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">EN + Regional</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-zinc-600 dark:text-zinc-400">
          <span>Vegetable Crop Leaf Classifier</span>
          <span className="font-mono">Bilingual Action Plan</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-44 w-full flex-col justify-between overflow-hidden rounded-xl border border-black/10 bg-[#F2F0E8]/90 p-4 dark:border-white/10 dark:bg-[#0B0C11]">
      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] text-[#9E780E] dark:text-[#D4AF37]">
        <span>WEB NEWS · WAYANAD 2024</span>
        <span>IEEE GTC 2025</span>
      </div>
      <svg
        viewBox="0 0 360 110"
        className="h-24 w-full text-[#9E780E] dark:text-[#D4AF37]"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 90 Q 55 45, 110 72 T 220 48 T 360 76"
          stroke="currentColor"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        <path
          d="M0 72 Q 65 25, 130 58 T 245 32 T 360 60"
          stroke="currentColor"
          strokeOpacity="0.5"
          strokeWidth="1.5"
        />
        <path
          d="M0 54 Q 80 12, 150 46 T 275 22 T 360 44"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx="152" cy="46" r="5" fill="currentColor" />
        <circle cx="152" cy="46" r="11" stroke="currentColor" strokeOpacity="0.45" strokeDasharray="3 3" />
        <circle cx="272" cy="24" r="4" fill="#E7C86E" />
      </svg>
      <div className="relative z-10 flex items-center justify-between text-[11px] text-zinc-600 dark:text-zinc-400">
        <span>Disaster Impact &amp; Gender Resilience</span>
        <span className="font-mono">SVM · 70–80% Acc</span>
      </div>
    </div>
  );
}
