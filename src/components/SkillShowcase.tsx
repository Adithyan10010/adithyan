import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import {
  BarChart3,
  BrainCircuit,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  MessageSquareText,
  Network,
  Radio,
  ScanEye,
  Server,
  Smartphone,
  Terminal,
} from 'lucide-react';
import {
  SKILL_GROUPS,
  type SkillGroupIcon,
  type SkillItemIcon,
} from '../data/portfolioData';
import { ParallaxHeading } from './ParallaxHeading';

type SkillViewFilter = 'ml' | 'web' | 'mobile' | 'all';

const LAYOUT_EASE = [0.16, 1, 0.3, 1] as const;

function GroupIcon({ icon, className }: { icon: SkillGroupIcon; className?: string }) {
  switch (icon) {
    case 'brain':
      return <BrainCircuit className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'smartphone':
      return <Smartphone className={className} />;
  }
}

function SkillIcon({ icon, className }: { icon: SkillItemIcon; className?: string }) {
  switch (icon) {
    case 'network':
      return <Network className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'message-square':
      return <MessageSquareText className={className} />;
    case 'scan-eye':
      return <ScanEye className={className} />;
    case 'bar-chart':
      return <BarChart3 className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'server':
      return <Server className={className} />;
    case 'database':
      return <Database className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'terminal':
      return <Terminal className={className} />;
    case 'smartphone':
      return <Smartphone className={className} />;
    case 'radio':
      return <Radio className={className} />;
  }
}

export function SkillShowcase() {
  const prefersReduced = useReducedMotion();
  const [skillFilter, setSkillFilter] = useState<SkillViewFilter>('ml');

  const expandedGroups =
    skillFilter === 'all'
      ? SKILL_GROUPS
      : SKILL_GROUPS.filter((g) => g.id === skillFilter);

  const tabs: { id: SkillViewFilter; label: string }[] = [
    { id: 'ml', label: 'ML Skills' },
    { id: 'web', label: 'Web Skills' },
    { id: 'mobile', label: 'Mobile & IoT' },
    { id: 'all', label: 'All Skills' },
  ];

  const transition = {
    duration: prefersReduced ? 0 : 0.28,
    ease: LAYOUT_EASE,
    layout: { duration: prefersReduced ? 0 : 0.34, ease: LAYOUT_EASE },
  };

  return (
    <LayoutGroup id="skills-layout">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <ParallaxHeading range={12}>
          <p className="font-mono text-xs uppercase tracking-widest text-[#9E780E] dark:text-[#D4AF37]">
            06. Technical Capabilities
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Core stack across ML, Web &amp; Mobile.
          </h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Select a skill heading to inspect specialized capabilities.
          </p>
        </ParallaxHeading>

        <div
          role="group"
          aria-label="Filter capability groups"
          className="flex flex-wrap items-center gap-1 rounded-xl border border-black/10 bg-white/70 p-1 dark:border-white/10 dark:bg-white/5"
        >
          {tabs.map((tab) => {
            const isActive = skillFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSkillFilter(tab.id)}
                aria-pressed={isActive}
                className={`relative whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'text-white dark:text-[#07070A]'
                    : 'text-zinc-600 hover:text-[#0A0A0F] dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="skill-filter-pill"
                    transition={{ duration: prefersReduced ? 0 : 0.28, ease: LAYOUT_EASE }}
                    className="absolute inset-0 rounded-lg bg-[#0A0A0F] dark:bg-[#D4AF37]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Loaded Skills Grid (Animated with Framer Motion layout + icons) */}
      <motion.div layout transition={transition} className="mt-10 space-y-8">
        <AnimatePresence mode="popLayout" initial={false}>
          {expandedGroups.map((group) => (
            <motion.div
              key={group.id}
              layout
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={transition}
            >
              <div className="mb-4 flex items-center justify-between gap-4 border-b border-black/10 pb-3 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <GroupIcon
                    icon={group.icon}
                    className="h-4 w-4 text-[#9E780E] dark:text-[#D4AF37]"
                  />
                  <h3 className="font-display text-lg font-bold tracking-tight text-[#0A0A0F] dark:text-white">
                    {group.label}
                  </h3>
                </div>
                <span className="font-mono text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {group.skills.length} Core Capabilities
                </span>
              </div>

              <motion.div layout className="skills-fluid-grid">
                <AnimatePresence mode="popLayout" initial={false}>
                  {group.skills.map((skill) => (
                    <motion.div
                      key={skill.name}
                      layout
                      initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -8 }}
                      transition={transition}
                      className="glass-card flex items-start gap-4 rounded-2xl p-5"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#9E780E]/25 bg-[#9E780E]/10 text-[#9E780E] dark:border-[#D4AF37]/30 dark:bg-[#D4AF37]/10 dark:text-[#D4AF37]">
                        <SkillIcon icon={skill.icon} className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="font-display text-sm font-bold text-[#0A0A0F] dark:text-white">
                          {skill.name}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {skill.focus}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </LayoutGroup>
  );
}
