import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Download,
  FileText,
  Github,
  Linkedin,
  Lock,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import {
  ACHIEVEMENT_METRICS,
  CERTIFICATES,
  EDUCATION_RECORDS,
  EXPERIENCE_TIMELINE,
  INITIAL_ACHIEVEMENTS,
  PROJECTS,
  SOCIAL_LINKS,
  TYPING_ROLES,
  type AchievementItem,
  type CertificateItem,
  type ProjectItem,
  type TimelineItem,
} from './data/portfolioData';
import { BrandLogo } from './components/BrandLogo';
import { ParticleCanvas } from './components/ParticleCanvas';
import { CursorGlow } from './components/CursorGlow';
import { RevealSection } from './components/RevealSection';
import { TiltCard } from './components/TiltCard';
import { MagneticProjectCard } from './components/MagneticProjectCard';
import { CountUpMetric } from './components/CountUpMetric';
import { ProjectVisual } from './components/ProjectVisual';
import { ProjectModal } from './components/ProjectModal';
import { CertificateModal } from './components/CertificateModal';
import { SkillShowcase } from './components/SkillShowcase';
import { ParallaxHeading } from './components/ParallaxHeading';
import { AdminPanelModal } from './components/AdminPanelModal';
import { PortraitGreeting } from './components/PortraitGreeting';
import { CvModal } from './components/CvModal';
import { NeuralDivider } from './components/NeuralDivider';
import { GitHubActionBadge } from './components/GitHubActionBadge';
import { estimateReadingTime } from './utils/readingTime';
import { parseGitHubRepo, type GitHubActionStatus } from './utils/githubActions';

export default function App() {
  const prefersReduced = useReducedMotion();

  // Brief executive monogram intro animation (skipped if reduced motion)
  const [showIntro, setShowIntro] = useState<boolean>(() => !prefersReduced);

  useEffect(() => {
    if (prefersReduced) {
      setShowIntro(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setShowIntro(false);
    }, 1250);
    return () => window.clearTimeout(timer);
  }, [prefersReduced]);

  // Theme state synced with <html class="dark">
  const [isDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return true;
    return document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Typing animation for roles in Hero
  const [roleIndex, setRoleIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(prefersReduced ? TYPING_ROLES[0].length : 0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (prefersReduced) {
      setRoleIndex(0);
      setCharIndex(TYPING_ROLES[0].length);
      return;
    }

    const currentRole = TYPING_ROLES[roleIndex];
    let delay = isDeleting ? 28 : 58;

    if (!isDeleting && charIndex === currentRole.length) {
      delay = 1800;
    } else if (isDeleting && charIndex === 0) {
      delay = 300;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting && charIndex < currentRole.length) {
        setCharIndex((c) => c + 1);
      } else if (!isDeleting && charIndex === currentRole.length) {
        setIsDeleting(true);
      } else if (isDeleting && charIndex > 0) {
        setCharIndex((c) => c - 1);
      } else {
        setIsDeleting(false);
        setRoleIndex((idx) => (idx + 1) % TYPING_ROLES.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charIndex, isDeleting, roleIndex, prefersReduced]);

  // Hero portrait subtle scroll parallax
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const portraitParallaxY = useSpring(useTransform(heroScrollProgress, [0, 1], [0, 26]), {
    stiffness: 150,
    damping: 28,
    mass: 0.35,
  });
  const portraitParallaxScale = useSpring(
    useTransform(heroScrollProgress, [0, 1], [1.03, 1.075]),
    {
      stiffness: 150,
      damping: 28,
      mass: 0.35,
    }
  );
  const portraitGlowParallaxY = useSpring(useTransform(heroScrollProgress, [0, 1], [0, 14]), {
    stiffness: 150,
    damping: 28,
    mass: 0.35,
  });

  // Scroll progress bar + experience timeline rail progress
  const [scrollProgress, setScrollProgress] = useState(0);
  const [timelineProgress, setTimelineProgress] = useState(0);
  const timelineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const handleScroll = () => {
      raf = 0;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0);

      if (timelineRef.current) {
        const rect = timelineRef.current.getBoundingClientRect();
        const raw = (window.innerHeight * 0.65 - rect.top) / rect.height;
        setTimelineProgress(Math.min(1, Math.max(0, raw)));
      }
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(handleScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  // Live portfolio data hydrated from PostgreSQL backend
  const [projectsList, setProjectsList] = useState<ProjectItem[]>(PROJECTS);
  const [certificatesList, setCertificatesList] = useState<CertificateItem[]>(CERTIFICATES);
  const [experiencesList, setExperiencesList] = useState<TimelineItem[]>(EXPERIENCE_TIMELINE);
  const [achievementsList, setAchievementsList] =
    useState<AchievementItem[]>(INITIAL_ACHIEVEMENTS);

  // Admin panel & Model CV modals
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [cvOpen, setCvOpen] = useState(false);

  const refreshPortfolio = async () => {
    try {
      const res = await fetch('/api/portfolio');
      if (!res.ok) return;
      const data = (await res.json()) as {
        projects?: ProjectItem[];
        certificates?: CertificateItem[];
        experiences?: TimelineItem[];
        achievements?: AchievementItem[];
      };
      if (Array.isArray(data.projects)) setProjectsList(data.projects);
      if (Array.isArray(data.certificates)) setCertificatesList(data.certificates);
      if (Array.isArray(data.experiences)) setExperiencesList(data.experiences);
      if (Array.isArray(data.achievements)) setAchievementsList(data.achievements);
    } catch {
      // Keep initial baseline data silently if offline
    }
  };

  useEffect(() => {
    refreshPortfolio();
  }, []);

  // Live GitHub Actions workflow status for repository links
  const [githubActionsMap, setGithubActionsMap] = useState<Record<string, GitHubActionStatus>>({});
  const [githubActionsLoading, setGithubActionsLoading] = useState<boolean>(false);

  const repoSlugsKey = Array.from(
    new Set(
      projectsList
        .map((p) => parseGitHubRepo(p.githubUrl))
        .filter((slug): slug is string => Boolean(slug))
    )
  ).join(',');

  useEffect(() => {
    if (!repoSlugsKey) {
      setGithubActionsMap({});
      setGithubActionsLoading(false);
      return;
    }

    const controller = new AbortController();
    setGithubActionsLoading(true);

    fetch(`/api/github/actions-status?repos=${encodeURIComponent(repoSlugsKey)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { statuses?: Record<string, GitHubActionStatus> } | null) => {
        if (data?.statuses) {
          setGithubActionsMap(data.statuses);
        }
      })
      .catch(() => {
        // Silent fallback if network request aborts or fails
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setGithubActionsLoading(false);
        }
      });

    return () => controller.abort();
  }, [repoSlugsKey]);

  // Project filter & inspection modal
  const [projectFilter, setProjectFilter] = useState<'all' | 'ml' | 'web' | 'edge'>('all');
  const [techFilter, setTechFilter] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedCertificate, setSelectedCertificate] = useState<CertificateItem | null>(null);

  const filteredProjects = projectsList.filter((p) => {
    const matchesCategory = projectFilter === 'all' || p.category === projectFilter;
    const matchesTech =
      !techFilter ||
      p.techStack.some((t) => t.toLowerCase() === techFilter.toLowerCase());
    return matchesCategory && matchesTech;
  });

  const publicationsList = achievementsList.filter((a) => a.isPublication);
  const recognitionsList = achievementsList.filter((a) => !a.isPublication);

  const liveMetrics = ACHIEVEMENT_METRICS.map((m) => {
    if (m.id === 'projects') return { ...m, value: projectsList.length };
    if (m.id === 'paper') return { ...m, value: Math.max(1, publicationsList.length) };
    return m;
  });

  // Portrait fallback & interactive hover wave state
  const [imgFailed, setImgFailed] = useState(false);
  const [isPortraitHovered, setIsPortraitHovered] = useState(false);

  // Copy email state
  const [copiedEmail, setCopiedEmail] = useState(false);
  const handleCopyEmail = async () => {
    const email = 'aadithyan758@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  // Contact form state
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: 'AI / ML Collaboration',
    message: '',
  });
  const [formError, setFormError] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) {
      setFormError('Please fill in your name, email address, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    setFormError('');
    setFormSubmitted(true);
  };

  const mailtoComposeHref = `mailto:aadithyan758@gmail.com?subject=${encodeURIComponent(
    `[${formState.subject}] Message from ${formState.name || 'Portfolio Visitor'}`
  )}&body=${encodeURIComponent(
    `${formState.message}\n\nFrom: ${formState.name} (${formState.email})`
  )}`;

  const fadeUp = (delaySeconds: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.6,
            delay: delaySeconds,
            ease: [0.16, 1, 0.3, 1] as const,
          },
        };

  return (
    <div className="relative min-h-screen bg-[#F6F5F0] text-[#0A0A0F] transition-colors duration-300 dark:bg-[#07070A] dark:text-[#F5F5F7]">
      {/* Animated Monogram Intro Overlay */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#07070A] text-[#F5F5F7]"
          >
            <BrandLogo size={76} animateOnMount />
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.45 }}
              className="mt-4 font-display text-xs font-semibold uppercase tracking-[0.28em] text-[#D4AF37]"
            >
              A. Adithyan
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      <CursorGlow isDark={isDark} />

      {/* Top reading progress hairline */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-50 h-[2px] bg-black/5 dark:bg-white/5"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-[#9E780E] via-[#D4AF37] to-[#E7C86E]"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* 3-Zone Top Navigation Contract */}
      <header className="sticky top-0 z-40 border-b border-black/10 bg-[#F6F5F0]/85 backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-[#07070A]/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
          {/* Zone 1: Single unified Brand Logo + Name */}
          <a
            href="#top"
            className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 font-display text-base font-bold tracking-tight text-[#0A0A0F] transition-colors hover:text-[#9E780E] dark:text-[#F5F5F7] dark:hover:text-[#D4AF37]"
          >
            <BrandLogo
              size={28}
              animateOnMount={false}
              className="transition-transform duration-300 group-hover:scale-105"
            />
            <span>A. Adithyan</span>
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600 dark:text-zinc-400"
          >
            <a
              href="#about"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0A0A0F] hover:underline hover:underline-offset-4 dark:hover:text-white"
            >
              About
            </a>
            <a
              href="#experience"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0A0A0F] hover:underline hover:underline-offset-4 dark:hover:text-white"
            >
              Experience
            </a>
            <a
              href="#projects"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0A0A0F] hover:underline hover:underline-offset-4 dark:hover:text-white"
            >
              Work
            </a>
            <a
              href="#certificates"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0A0A0F] hover:underline hover:underline-offset-4 dark:hover:text-white"
            >
              Certificates
            </a>
            <a
              href="#skills"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0A0A0F] hover:underline hover:underline-offset-4 dark:hover:text-white"
            >
              Skills
            </a>
          </nav>

          {/* Zone 3: 1 Primary CTA action */}
          <div className="shrink-0">
            <a
              href="#contact"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#0A0A0F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-[#D4AF37] dark:text-[#07070A] dark:hover:bg-[#E7C86E]"
            >
              <span>Let’s Talk</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      <main id="top" className="snap-sections-container">
        {/* 1. EXECUTIVE HERO SECTION */}
        <section
          ref={heroRef}
          className="relative overflow-hidden border-b border-black/10 py-14 sm:py-20 lg:py-24 dark:border-white/10"
        >
          <ParticleCanvas isDark={isDark} />

          <div className="relative z-10 mx-auto max-w-6xl px-6">
            {/* Hero Utility Strip */}
            <motion.div
              {...fadeUp(0.05)}
              className="mb-12 flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-4 text-xs text-zinc-600 dark:border-white/10 dark:text-zinc-400"
            >
              <div className="flex items-center gap-2 font-mono">
                <MapPin className="h-3.5 w-3.5 text-[#9E780E] dark:text-[#D4AF37]" />
                <span>Kerala, India</span>
                <span aria-hidden="true">·</span>
                <span>AI / ML Developer &amp; Co-founder</span>
              </div>
            </motion.div>

            {/* Executive Name + Side-by-Side Portrait Lockup */}
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-8">
                {/* Side-by-side Name + Large Blended Executive Portrait Lockup */}
                <motion.div
                  {...fadeUp(0.14)}
                  className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-7 lg:gap-8"
                >
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label="Portrait of A. Adithyan — hover or focus to wave hello"
                    onMouseEnter={() => setIsPortraitHovered(true)}
                    onMouseLeave={() => setIsPortraitHovered(false)}
                    onFocus={() => setIsPortraitHovered(true)}
                    onBlur={() => setIsPortraitHovered(false)}
                    onClick={() => setIsPortraitHovered((prev) => !prev)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setIsPortraitHovered((prev) => !prev);
                      }
                    }}
                    className="group relative h-64 w-60 shrink-0 cursor-pointer rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/70 sm:h-72 sm:w-68 lg:h-80 lg:w-72 xl:h-[22rem] xl:w-[19.5rem]"
                  >
                    {/* Subtle warm gold ambient backlight behind portrait with counter-depth drift */}
                    <motion.div
                      aria-hidden="true"
                      style={
                        prefersReduced
                          ? undefined
                          : { y: portraitGlowParallaxY, willChange: 'transform' }
                      }
                      animate={{
                        opacity: isPortraitHovered ? 1 : 0.8,
                        scale: isPortraitHovered && !prefersReduced ? 1.08 : 1,
                      }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(circle_at_50%_38%,rgba(158,120,14,0.18),transparent_68%)] blur-xl dark:bg-[radial-gradient(circle_at_50%_38%,rgba(212,175,55,0.24),transparent_66%)]"
                    />

                    <PortraitGreeting visible={isPortraitHovered} />

                    <div className="portrait-blend-mask relative h-full w-full overflow-hidden">
                      {!imgFailed ? (
                        <motion.div
                          animate={
                            isPortraitHovered && !prefersReduced
                              ? { y: -6, rotate: -1.2, scale: 1.03 }
                              : { y: 0, rotate: 0, scale: 1 }
                          }
                          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                          className="h-full w-full"
                        >
                          <motion.img
                            src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_3.18.38_PM_6a091c5d.jpeg"
                            alt="Portrait of A. Adithyan"
                            referrerPolicy="no-referrer"
                            onError={() => setImgFailed(true)}
                            style={
                              prefersReduced
                                ? undefined
                                : {
                                    y: portraitParallaxY,
                                    scale: portraitParallaxScale,
                                    willChange: 'transform',
                                  }
                            }
                            className="h-full w-full scale-[1.03] object-cover object-[50%_15%] contrast-[1.03] dark:mix-blend-lighten"
                          />
                        </motion.div>
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-display text-2xl font-bold text-[#D4AF37]">
                          AA
                        </div>
                      )}
                      {/* Soft bottom dissolve into page canvas */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#FAF9F5] via-[#FAF9F5]/45 to-transparent dark:from-[#07070A] dark:via-[#07070A]/45"
                      />
                    </div>
                  </div>

                  <div>
                    <p className="font-mono text-xs font-medium uppercase tracking-widest text-[#9E780E] dark:text-[#D4AF37]">
                      Applied Machine Learning · Executive Engineering
                    </p>
                    <h1 className="mt-2.5 text-4xl font-bold tracking-tight text-[#0A0A0F] sm:text-5xl xl:text-6xl dark:text-white">
                      A. Adithyan
                    </h1>
                    <div className="mt-3 flex min-h-[2rem] items-center font-display text-lg font-medium text-zinc-700 sm:text-xl dark:text-zinc-300">
                      <span>{TYPING_ROLES[roleIndex].slice(0, charIndex)}</span>
                      <span
                        aria-hidden="true"
                        className="ml-1 inline-block h-5 w-[2px] animate-pulse bg-[#9E780E] dark:bg-[#D4AF37]"
                      />
                    </div>
                  </div>
                </motion.div>

                <motion.p
                  {...fadeUp(0.26)}
                  className="mt-7 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400"
                >
                  CS graduate, IEEE Xplore published researcher, and Co-founder &amp; Technical Head
                  at 12codes. I architect dependable machine learning models, offline edge-AI tools,
                  and full-stack software built for real-world deployment.
                </motion.p>

                <motion.div
                  {...fadeUp(0.36)}
                  className="mt-8 flex flex-wrap items-center gap-4"
                >
                  <a
                    href="#projects"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0A0A0F] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 dark:bg-[#D4AF37] dark:text-[#07070A] dark:hover:bg-[#E7C86E]"
                  >
                    <span>Explore Selected Work</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setCvOpen(true)}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#9E780E]/40 bg-[#9E780E]/10 px-6 py-3 text-sm font-semibold text-[#9E780E] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9E780E] hover:bg-[#9E780E]/15 dark:border-[#D4AF37]/45 dark:bg-[#D4AF37]/10 dark:text-[#E7C86E] dark:hover:border-[#D4AF37] dark:hover:bg-[#D4AF37]/20"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download CV</span>
                  </button>
                  <a
                    href="#contact"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-black/20 bg-white/60 px-6 py-3 text-sm font-semibold text-[#0A0A0F] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9E780E] hover:text-[#9E780E] dark:border-white/20 dark:bg-white/5 dark:text-white dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37]"
                  >
                    <span>Schedule a Conversation</span>
                  </a>
                </motion.div>
              </div>

              {/* Right Column: Animated Architectural Brand Emblem Card */}
              <motion.div {...fadeUp(0.3)} className="lg:col-span-4">
                <TiltCard goldHighlight className="p-7">
                  <div className="flex items-center justify-between border-b border-black/10 pb-5 dark:border-white/10">
                    <BrandLogo size={54} animateOnMount={!showIntro} />
                    <div className="text-right">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                        Technical Head
                      </p>
                      <p className="mt-0.5 font-display text-lg font-bold">12codes</p>
                    </div>
                  </div>
                  <dl className="mt-5 space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-4">
                      <dt className="shrink-0 text-zinc-500 dark:text-zinc-400">Primary Focus</dt>
                      <dd className="text-right font-medium text-[#0A0A0F] dark:text-white">
                        ML, AI Researcher, IoT Enthusiast &amp; Full-Stack
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-zinc-500 dark:text-zinc-400">Research</dt>
                      <dd className="font-medium text-[#0A0A0F] dark:text-white">
                        {publicationsList.length} IEEE Xplore{' '}
                        {publicationsList.length === 1 ? 'Paper' : 'Papers'}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-zinc-500 dark:text-zinc-400">Education</dt>
                      <dd className="font-medium tabular-nums text-[#9E780E] dark:text-[#D4AF37]">
                        MCA · BCA (8.72 CGPA)
                      </dd>
                    </div>
                  </dl>
                </TiltCard>
              </motion.div>
            </div>

            {/* Executive 4-Column KPI Strip */}
            <motion.div
              {...fadeUp(0.45)}
              className="mt-14 grid grid-cols-2 divide-y divide-black/10 border-t border-black/10 pt-8 sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-white/10 dark:border-white/10"
            >
              {liveMetrics.map((item, idx) => (
                <div
                  key={item.id}
                  className={`py-3 sm:py-0 ${
                    idx === 0 ? 'sm:pr-6' : idx === 3 ? 'sm:pl-6' : 'sm:px-6'
                  }`}
                >
                  <p className="font-display text-2xl font-bold tracking-tight text-[#0A0A0F] sm:text-3xl dark:text-[#E7C86E]">
                    <CountUpMetric
                      value={item.value}
                      decimals={item.decimals}
                      prefix={item.prefix}
                      suffix={item.suffix}
                    />
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#0A0A0F] dark:text-white">
                    {item.label}
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{item.context}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* 2. ABOUT SECTION — Editorial 12-Col Split */}
        <section id="about" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <RevealSection className="lg:col-span-5">
                <ParallaxHeading range={12}>
                  <p className="font-mono text-xs uppercase tracking-widest text-[#9E780E] dark:text-[#D4AF37]">
                    01. Executive Profile
                  </p>
                  <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                    Bridging research discipline with production software.
                  </h2>
                </ParallaxHeading>
                <p className="mt-5 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
                  I focus on practical intelligence—building machine learning models that generalize
                  cleanly and shipping software that works reliably in real-world environments.
                </p>
              </RevealSection>

              <RevealSection delay={100} className="lg:col-span-7">
                <div className="space-y-8">
                  <div className="space-y-4 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
                    <p>
                      After graduating with a BCA from Amrita School of Computing (Amrita Vishwa
                      Vidyapeetham, Amritapuri) with an{' '}
                      <span className="font-semibold tabular-nums text-[#0A0A0F] dark:text-white">
                        8.72 CGPA
                      </span>
                      , I began pursuing my Master of Computer Applications (MCA) at LEAD College
                      Autonomous.
                    </p>
                    <p>
                      During my 9-month internship at Amrita’s Center for Wireless Networks &amp;
                      Applications, I engineered machine learning pipelines for disaster impact
                      assessment—research that culminated in a published IEEE Xplore paper. Today,
                      as Co-founder and Technical Head of 12codes, I lead end-to-end delivery of
                      web, mobile, and applied AI solutions.
                    </p>
                  </div>

                  {/* Clean Architectural Academic Ledger */}
                  <div className="border-t border-black/10 pt-6 dark:border-white/10">
                    <p className="font-mono text-xs uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                      Academic Credentials
                    </p>
                    <div className="mt-4 divide-y divide-black/10 dark:divide-white/10">
                      {EDUCATION_RECORDS.map((edu, idx) => (
                        <div
                          key={edu.degree}
                          className={`grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-baseline ${
                            idx === 0 ? 'pb-5' : 'pt-5'
                          }`}
                        >
                          <span className="font-mono text-xs text-[#9E780E] sm:col-span-3 dark:text-[#D4AF37]">
                            {edu.period}
                          </span>
                          <div className="sm:col-span-9">
                            <h3 className="font-display text-base font-bold text-[#0A0A0F] dark:text-white">
                              {edu.degree}
                            </h3>
                            <p className="mt-0.5 text-sm text-zinc-700 dark:text-zinc-300">
                              {edu.institution} · {edu.location}
                            </p>
                            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                              {edu.detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </RevealSection>
            </div>
          </div>
        </section>

        {/* 3. EXPERIENCE SECTION — 9-Month Internship & Leadership Ledger */}
        <section
          id="experience"
          className="relative py-20 sm:py-24"
        >
          <NeuralDivider />
          <div className="mx-auto max-w-6xl px-6">
            <RevealSection>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <ParallaxHeading range={12}>
                  <p className="font-mono text-xs uppercase tracking-widest text-[#9E780E] dark:text-[#D4AF37]">
                    02. Experience
                  </p>
                  <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                    9-month ML internship &amp; technical leadership.
                  </h2>
                </ParallaxHeading>
                <p className="max-w-md text-sm text-zinc-600 dark:text-zinc-400">
                  Chronological record of research engineering, cyber security training, and startup
                  leadership.
                </p>
              </div>
            </RevealSection>

            <div ref={timelineRef} className="relative mt-12 pl-7 sm:pl-10">
              <div
                aria-hidden="true"
                className="absolute bottom-2 left-2 top-2 w-px bg-black/10 dark:bg-white/10"
              />
              <div
                aria-hidden="true"
                className="absolute left-2 top-2 w-px origin-top bg-gradient-to-b from-[#9E780E] via-[#D4AF37] to-[#E7C86E]"
                style={{
                  height: 'calc(100% - 1rem)',
                  transform: `scaleY(${prefersReduced ? 1 : timelineProgress})`,
                }}
              />

              <div className="divide-y divide-black/10 dark:divide-white/10">
                {experiencesList.map((item, idx) => (
                  <RevealSection key={item.id} delay={idx * 90}>
                    <div className="relative py-7 first:pt-2 last:pb-2">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[25px] top-8 h-3 w-3 rounded-full border-2 sm:-left-[37px] ${
                          item.isFeatured
                            ? 'border-[#D4AF37] bg-[#07070A] shadow-[0_0_0_4px_rgba(212,175,55,0.2)]'
                            : 'border-zinc-400 bg-[#F6F5F0] dark:border-zinc-500 dark:bg-[#07070A]'
                        }`}
                      />
                      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                        <div className="lg:col-span-3">
                          <span className="font-mono text-xs font-semibold text-[#9E780E] dark:text-[#D4AF37]">
                            {item.period}
                          </span>
                          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                            {item.location}
                          </p>
                        </div>

                        <div className="lg:col-span-9">
                          <h3 className="text-xl font-bold tracking-tight">{item.role}</h3>
                          <p className="mt-0.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                            {item.organization}
                          </p>
                          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {item.description}
                          </p>
                          {item.highlight && (
                            <p className="mt-3 text-xs font-semibold text-[#9E780E] dark:text-[#E7C86E]">
                              Key Outcome · {item.highlight}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </RevealSection>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. PROJECTS SECTION */}
        <section
          id="projects"
          className="relative py-20 sm:py-24"
        >
          <NeuralDivider />
          <div className="mx-auto max-w-6xl px-6">
            <LayoutGroup id="projects-layout">
              <RevealSection>
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                  <ParallaxHeading range={12}>
                    <p className="font-mono text-xs uppercase tracking-widest text-[#9E780E] dark:text-[#D4AF37]">
                      03. Selected Work
                    </p>
                    <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                      Production systems &amp; applied ML case studies.
                    </h2>
                  </ParallaxHeading>

                  {/* Interactive Filter Controls */}
                  <div
                    role="group"
                    aria-label="Filter projects by domain"
                    className="flex flex-wrap items-center gap-1 rounded-xl border border-black/10 bg-white/70 p-1 dark:border-white/10 dark:bg-white/5"
                  >
                    {[
                      { id: 'all', label: 'All Projects' },
                      { id: 'ml', label: 'Machine Learning' },
                      { id: 'web', label: 'Web & AI' },
                      { id: 'edge', label: 'Edge & Hackathon' },
                    ].map((tab) => {
                      const isActive = projectFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() =>
                            setProjectFilter(tab.id as 'all' | 'ml' | 'web' | 'edge')
                          }
                          aria-pressed={isActive}
                          className={`relative whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                            isActive
                              ? 'text-white dark:text-[#07070A]'
                              : 'text-zinc-600 hover:text-[#0A0A0F] dark:text-zinc-400 dark:hover:text-white'
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="project-filter-pill"
                              transition={{
                                duration: prefersReduced ? 0 : 0.28,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              className="absolute inset-0 rounded-lg bg-[#0A0A0F] dark:bg-[#D4AF37]"
                            />
                          )}
                          <span className="relative z-10">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </RevealSection>

              {techFilter && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#9E780E]/25 bg-[#9E780E]/[0.06] px-4 py-2.5 text-xs dark:border-[#D4AF37]/25 dark:bg-[#D4AF37]/10">
                  <div className="flex flex-wrap items-center gap-2 text-zinc-700 dark:text-zinc-200">
                    <span className="font-mono uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                      Tech Filter:
                    </span>
                    <span className="inline-flex items-center rounded-full bg-[#0A0A0F] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white dark:bg-[#D4AF37] dark:text-[#07070A]">
                      {techFilter}
                    </span>
                    <span className="text-zinc-500 dark:text-zinc-400">
                      ({filteredProjects.length}{' '}
                      {filteredProjects.length === 1 ? 'project' : 'projects'})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTechFilter(null)}
                    className="inline-flex items-center gap-1 rounded-full border border-black/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-zinc-700 transition-colors hover:border-[#9E780E] hover:text-[#9E780E] dark:border-white/15 dark:text-zinc-200 dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37]"
                  >
                    <span>Clear</span>
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              )}

              <motion.div
                layout
                transition={{
                  layout: { duration: prefersReduced ? 0 : 0.34, ease: [0.16, 1, 0.3, 1] },
                }}
                className="projects-fluid-grid mt-10"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {filteredProjects.map((project, idx) => (
                    <motion.div
                      key={project.id}
                      layout
                      initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 14 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -10 }}
                      transition={{
                        duration: prefersReduced ? 0 : 0.28,
                        ease: [0.16, 1, 0.3, 1],
                        layout: { duration: prefersReduced ? 0 : 0.34, ease: [0.16, 1, 0.3, 1] },
                      }}
                      className="project-card-shell h-full"
                    >
                      <MagneticProjectCard
                        goldHighlight={idx === 0}
                        onClick={() => setSelectedProject(project)}
                        className="project-card-body group flex h-full cursor-pointer flex-col justify-between p-6 sm:p-7"
                      >
                        <div>
                          <ProjectVisual type={project.visualType} />

                          <div className="mt-6">
                            {(() => {
                              const rt = estimateReadingTime(
                                project.title,
                                project.subtitle,
                                project.summary,
                                project.problem,
                                project.approach,
                                project.outcome
                              );
                              return (
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <p className="font-mono text-xs uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                                    {project.categoryLabel}
                                  </p>
                                  <span
                                    aria-label={rt.ariaLabel}
                                    title={`${rt.wordCount} words`}
                                    className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500 dark:text-zinc-400"
                                  >
                                    <Clock className="h-3 w-3" aria-hidden="true" />
                                    <span>{rt.label}</span>
                                  </span>
                                </div>
                              );
                            })()}
                            <div className="mt-1.5 flex items-start justify-between gap-4">
                              <div>
                                <h3 className="text-xl font-bold tracking-tight transition-colors group-hover:text-[#9E780E] dark:group-hover:text-[#D4AF37]">
                                  {project.title}
                                </h3>
                                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                                  {project.subtitle}
                                </p>
                              </div>
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/10 text-zinc-600 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[#9E780E] group-hover:text-[#9E780E] dark:border-white/10 dark:text-zinc-400 dark:group-hover:border-[#D4AF37] dark:group-hover:text-[#D4AF37]">
                                <ArrowUpRight className="h-4 w-4" />
                              </span>
                            </div>

                            <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                              {project.summary}
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 border-t border-black/10 pt-4 dark:border-white/10">
                          <div
                            className="flex flex-wrap items-center gap-1.5"
                            role="group"
                            aria-label={`Technologies used in ${project.title}`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {project.techStack.map((tech) => {
                              const isTechActive =
                                techFilter !== null &&
                                techFilter.toLowerCase() === tech.toLowerCase();
                              return (
                                <button
                                  key={tech}
                                  type="button"
                                  aria-pressed={isTechActive}
                                  title={
                                    isTechActive
                                      ? `Clear ${tech} filter`
                                      : `Filter projects by ${tech}`
                                  }
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setTechFilter((prev) =>
                                      prev && prev.toLowerCase() === tech.toLowerCase()
                                        ? null
                                        : tech
                                    );
                                  }}
                                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/70 ${
                                    isTechActive
                                      ? 'border-[#0A0A0F] bg-[#0A0A0F] text-white shadow-sm dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#07070A]'
                                      : 'border-black/10 bg-black/[0.035] text-zinc-700 hover:border-[#9E780E]/55 hover:bg-[#9E780E]/10 hover:text-[#9E780E] dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-300 dark:hover:border-[#D4AF37]/55 dark:hover:bg-[#D4AF37]/15 dark:hover:text-[#E7C86E]'
                                  }`}
                                >
                                  {tech}
                                </button>
                              );
                            })}
                          </div>

                          <div
                            className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {project.githubUrl &&
                              (() => {
                                const repoSlug = parseGitHubRepo(project.githubUrl);
                                return (
                                  <div className="inline-flex flex-wrap items-center gap-2">
                                    <a
                                      href={project.githubUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 text-zinc-700 transition-colors hover:text-[#9E780E] dark:text-zinc-300 dark:hover:text-[#D4AF37]"
                                    >
                                      <Github className="h-3.5 w-3.5" />
                                      <span>GitHub</span>
                                    </a>
                                    {repoSlug && (
                                      <>
                                        <span
                                          aria-hidden="true"
                                          className="text-zinc-400 dark:text-zinc-600"
                                        >
                                          ·
                                        </span>
                                        <GitHubActionBadge
                                          status={githubActionsMap[repoSlug]}
                                          loading={githubActionsLoading}
                                        />
                                      </>
                                    )}
                                  </div>
                                );
                              })()}
                            {project.paperUrl && (
                              <a
                                href={project.paperUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-zinc-700 transition-colors hover:text-[#9E780E] dark:text-zinc-300 dark:hover:text-[#D4AF37]"
                              >
                                <ArrowUpRight className="h-3.5 w-3.5" />
                                <span>IEEE Paper</span>
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => setSelectedProject(project)}
                              className="ml-auto text-[#9E780E] hover:underline dark:text-[#D4AF37]"
                            >
                              Case Study
                            </button>
                          </div>
                        </div>
                      </MagneticProjectCard>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
              {filteredProjects.length === 0 && (
                <div className="mt-8 rounded-2xl border border-black/10 bg-white/60 p-8 text-center dark:border-white/10 dark:bg-white/[0.03]">
                  <p className="text-sm text-zinc-600 dark:text-zinc-300">
                    No projects match the current category and technology filter combination.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setProjectFilter('all');
                      setTechFilter(null);
                    }}
                    className="mt-4 inline-flex items-center rounded-full bg-[#0A0A0F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-[#D4AF37] dark:text-[#07070A] dark:hover:bg-[#E7C86E]"
                  >
                    Reset all filters
                  </button>
                </div>
              )}
            </LayoutGroup>
          </div>
        </section>

        {/* 5. ACHIEVEMENTS & SINGLE RESEARCH PAPER */}
        <section
          id="achievements"
          className="relative py-20 sm:py-24"
        >
          <NeuralDivider />
          <div className="mx-auto max-w-6xl px-6">
            <RevealSection>
              <ParallaxHeading range={12}>
                <p className="font-mono text-xs uppercase tracking-widest text-[#9E780E] dark:text-[#D4AF37]">
                  04. Achievements &amp; Research
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                  Peer-reviewed ML publication &amp; competitive merit.
                </h2>
              </ParallaxHeading>
            </RevealSection>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-8">
                {publicationsList.map((pub, idx) => (
                  <RevealSection key={pub.id} delay={80 + idx * 60}>
                    <TiltCard goldHighlight className="flex flex-col justify-between p-7 sm:p-9">
                      <div>
                        {(() => {
                          const rt = estimateReadingTime(
                            pub.title,
                            pub.category,
                            pub.issuer,
                            pub.description
                          );
                          return (
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="font-mono text-xs uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                                {pub.category}
                              </p>
                              <span
                                aria-label={rt.ariaLabel}
                                title={`${rt.wordCount} words`}
                                className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400"
                              >
                                <Clock className="h-3 w-3" aria-hidden="true" />
                                <span>{rt.label}</span>
                              </span>
                            </div>
                          );
                        })()}
                        <h3 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                          {pub.title}
                        </h3>
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
                          {pub.description}
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-5 dark:border-white/10">
                        <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                          {pub.documentId ? `${pub.documentId} · ` : ''}
                          {pub.issuer} · {pub.date}
                        </span>
                        {pub.linkUrl && (
                          <a
                            href={pub.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9E780E] hover:underline dark:text-[#D4AF37]"
                          >
                            <span>Read Publication</span>
                            <ArrowUpRight className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </TiltCard>
                  </RevealSection>
                ))}
              </div>

              <RevealSection delay={140} className="lg:col-span-4">
                <TiltCard className="flex h-full flex-col justify-between p-7 sm:p-8">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                      Recognition &amp; Credentials
                    </p>
                    <div className="mt-5 space-y-5 divide-y divide-black/10 dark:divide-white/10">
                      {recognitionsList.map((rec, idx) => (
                        <div key={rec.id} className={idx > 0 ? 'pt-4' : ''}>
                          <h4 className="font-display text-base font-semibold">{rec.title}</h4>
                          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                            {rec.issuer} · {rec.date}
                          </p>
                          {rec.description && (
                            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                              {rec.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </TiltCard>
              </RevealSection>
            </div>
          </div>
        </section>

        {/* 6. CERTIFICATES SECTION */}
        <section
          id="certificates"
          className="relative py-20 sm:py-24"
        >
          <NeuralDivider />
          <div className="mx-auto max-w-6xl px-6">
            <RevealSection>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <ParallaxHeading range={12}>
                  <p className="font-mono text-xs uppercase tracking-widest text-[#9E780E] dark:text-[#D4AF37]">
                    05. Verified Credentials
                  </p>
                  <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                    Certificates &amp; specialized training.
                  </h2>
                </ParallaxHeading>
                <p className="max-w-md text-sm text-zinc-600 dark:text-zinc-400">
                  Formal internship, hackathon merit, computer vision, and cyber security
                  certifications. Click any credential to inspect the full document.
                </p>
              </div>
            </RevealSection>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {certificatesList.map((cert, idx) => (
                <RevealSection key={cert.id} delay={idx * 70}>
                  <TiltCard
                    goldHighlight={idx < 2}
                    onClick={() => setSelectedCertificate(cert)}
                    className="group flex h-full cursor-pointer flex-col justify-between p-5"
                  >
                    <div>
                      <div className="relative h-44 w-full overflow-hidden rounded-xl border border-black/10 bg-[#F2F0E8] dark:border-white/10 dark:bg-[#0B0C11]">
                        {cert.fileType === 'image' ? (
                          <img
                            src={cert.fileUrl}
                            alt={cert.title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col justify-between p-4">
                            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                              <span>PDF Credential</span>
                              <span>Verified</span>
                            </div>
                            <div className="flex flex-col items-start gap-2">
                              <FileText className="h-7 w-7 text-[#9E780E] dark:text-[#D4AF37]" />
                              <p className="line-clamp-2 font-display text-sm font-semibold text-[#0A0A0F] dark:text-white">
                                {cert.issuer}
                              </p>
                            </div>
                            <div className="flex items-center justify-between border-t border-black/10 pt-2 font-mono text-[10px] text-zinc-500 dark:border-white/10 dark:text-zinc-400">
                              <span>{cert.date}</span>
                              <span>Preview PDF ↗</span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-5">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                          {cert.category} · {cert.date}
                        </p>
                        <h3 className="mt-1.5 font-display text-lg font-bold tracking-tight transition-colors group-hover:text-[#9E780E] dark:group-hover:text-[#D4AF37]">
                          {cert.title}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                          {cert.issuer}
                        </p>
                        <p className="mt-2.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {cert.description}
                        </p>
                      </div>
                    </div>

                    <div
                      className="mt-5 flex items-center justify-between border-t border-black/10 pt-3 text-xs font-semibold dark:border-white/10"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedCertificate(cert)}
                        className="text-[#9E780E] hover:underline dark:text-[#D4AF37]"
                      >
                        Inspect Certificate
                      </button>
                      <a
                        href={cert.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-zinc-600 transition-colors hover:text-[#0A0A0F] dark:text-zinc-400 dark:hover:text-white"
                      >
                        <span>Open</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </TiltCard>
                </RevealSection>
              ))}
            </div>
          </div>
        </section>

        {/* 7. SKILLS SECTION — Interactive Grouped Heads + Iconized Skill Grid */}
        <section
          id="skills"
          className="relative py-20 sm:py-24"
        >
          <NeuralDivider />
          <div className="mx-auto max-w-6xl px-6">
            <RevealSection>
              <SkillShowcase />
            </RevealSection>
          </div>
        </section>

        {/* 7. STARTUP SECTION: 12codes */}
        <section
          id="startup"
          className="relative py-20 sm:py-24"
        >
          <NeuralDivider />
          <div className="mx-auto max-w-6xl px-6">
            <RevealSection>
              <TiltCard goldHighlight className="p-8 sm:p-12">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
                  <div className="lg:col-span-7">
                    <ParallaxHeading range={12}>
                      <p className="font-mono text-xs uppercase tracking-widest text-[#9E780E] dark:text-[#D4AF37]">
                        07. Startup Venture
                      </p>
                      <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
                        12codes
                      </h2>
                    </ParallaxHeading>
                    <p className="mt-2 text-base font-semibold text-zinc-700 dark:text-zinc-200">
                      Co-founder &amp; Technical Head
                    </p>
                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
                      12codes is a software solutions studio I co-founded with friends. As Technical
                      Head, I oversee system architecture and engineering execution—delivering
                      custom websites, web applications, mobile apps, and applied student projects.
                    </p>

                    <div className="mt-7">
                      <a
                        href="https://twelvecodes.in/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0A0A0F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-[#D4AF37] dark:text-[#07070A] dark:hover:bg-[#E7C86E]"
                      >
                        <span>Visit 12codes</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </div>
                  </div>

                  <div className="divide-y divide-black/10 lg:col-span-5 dark:divide-white/10">
                    <div className="pb-4">
                      <p className="font-mono text-xs uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                        Leadership Role
                      </p>
                      <p className="mt-1 text-sm font-semibold">
                        Co-founder &amp; Technical Head
                      </p>
                    </div>
                    <div className="py-4">
                      <p className="font-mono text-xs uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                        Product Delivery
                      </p>
                      <p className="mt-1 text-sm font-semibold">
                        Websites · Web Applications · Android Apps
                      </p>
                    </div>
                    <div className="pt-4">
                      <p className="font-mono text-xs uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                        Technical Mentorship
                      </p>
                      <p className="mt-1 text-sm font-semibold">
                        Engineering Builds &amp; Projects for Students
                      </p>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </RevealSection>
          </div>
        </section>

        {/* 8. CONTACT SECTION */}
        <section
          id="contact"
          className="relative py-20 sm:py-24"
        >
          <NeuralDivider />
          <div className="mx-auto max-w-6xl px-6">
            <RevealSection>
              <ParallaxHeading range={12}>
                <p className="font-mono text-xs uppercase tracking-widest text-[#9E780E] dark:text-[#D4AF37]">
                  08. Contact
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                  Let’s build something impactful.
                </h2>
              </ParallaxHeading>
            </RevealSection>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <RevealSection delay={80} className="lg:col-span-5">
                <TiltCard className="flex h-full flex-col justify-between p-7 sm:p-8">
                  <div>
                    <h3 className="text-xl font-bold">Direct Channels</h3>
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                      Available for ML engineering roles, research collaboration, and product builds
                      through 12codes.
                    </p>

                    <div className="mt-6 rounded-xl border border-black/10 bg-black/[0.03] p-4 dark:border-white/10 dark:bg-white/[0.03]">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#9E780E] dark:text-[#D4AF37]">
                        Email
                      </p>
                      <a
                        href="mailto:aadithyan758@gmail.com"
                        className="mt-1 block break-all text-sm font-semibold hover:underline"
                      >
                        aadithyan758@gmail.com
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-black/15 px-3 py-1.5 text-xs font-medium transition-colors hover:border-[#9E780E] hover:text-[#9E780E] dark:border-white/15 dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37]"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                            <span>Copied to clipboard</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy email</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="mt-8 border-t border-black/10 pt-5 dark:border-white/10">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Profiles &amp; Publication
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      {SOCIAL_LINKS.map((link) => (
                        <a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center justify-between rounded-lg border border-black/10 px-3 py-2.5 text-xs font-semibold transition-colors hover:border-[#9E780E] hover:text-[#9E780E] dark:border-white/10 dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37]"
                        >
                          <span className="flex items-center gap-1.5">
                            {link.label === 'GitHub' && <Github className="h-3.5 w-3.5" />}
                            {link.label === 'LinkedIn' && <Linkedin className="h-3.5 w-3.5" />}
                            {link.label}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                </TiltCard>
              </RevealSection>

              <RevealSection delay={160} className="lg:col-span-7">
                <TiltCard className="h-full p-7 sm:p-8">
                  {formSubmitted ? (
                    <div className="flex h-full flex-col items-start justify-center py-6">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D4AF37]/20 text-[#9E780E] dark:text-[#D4AF37]">
                        <Check className="h-5 w-5" />
                      </span>
                      <h3 className="mt-4 text-2xl font-bold">Inquiry ready</h3>
                      <p className="mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-300">
                        Thank you, {formState.name}. Dispatch your note directly via your email
                        client below, or compose another inquiry.
                      </p>
                      <div className="mt-6 flex flex-wrap gap-3">
                        <a
                          href={mailtoComposeHref}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#0A0A0F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-[#D4AF37] dark:text-[#07070A] dark:hover:bg-[#E7C86E]"
                        >
                          <Mail className="h-4 w-4" />
                          <span>Open in Mail App</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setFormSubmitted(false);
                            setFormState({
                              name: '',
                              email: '',
                              subject: 'AI / ML Collaboration',
                              message: '',
                            });
                          }}
                          className="rounded-xl border border-black/15 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-[#9E780E] dark:border-white/15 dark:hover:border-[#D4AF37]"
                        >
                          Write Another
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                      <h3 className="text-xl font-bold">Send an Inquiry</h3>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="contact-name"
                            className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                          >
                            Name
                          </label>
                          <input
                            id="contact-name"
                            type="text"
                            required
                            value={formState.name}
                            onChange={(e) =>
                              setFormState((s) => ({ ...s, name: e.target.value }))
                            }
                            placeholder="Your name"
                            className="mt-1.5 w-full rounded-xl border border-black/15 bg-white/80 px-4 py-2.5 text-sm text-[#0A0A0F] outline-none transition-colors focus:border-[#9E780E] dark:border-white/15 dark:bg-[#07070A]/70 dark:text-white dark:focus:border-[#D4AF37]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="contact-email"
                            className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                          >
                            Email
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            required
                            value={formState.email}
                            onChange={(e) =>
                              setFormState((s) => ({ ...s, email: e.target.value }))
                            }
                            placeholder="you@example.com"
                            className="mt-1.5 w-full rounded-xl border border-black/15 bg-white/80 px-4 py-2.5 text-sm text-[#0A0A0F] outline-none transition-colors focus:border-[#9E780E] dark:border-white/15 dark:bg-[#07070A]/70 dark:text-white dark:focus:border-[#D4AF37]"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-subject"
                          className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                        >
                          Topic
                        </label>
                        <select
                          id="contact-subject"
                          value={formState.subject}
                          onChange={(e) =>
                            setFormState((s) => ({ ...s, subject: e.target.value }))
                          }
                          className="mt-1.5 w-full rounded-xl border border-black/15 bg-white/80 px-4 py-2.5 text-sm text-[#0A0A0F] outline-none transition-colors focus:border-[#9E780E] dark:border-white/15 dark:bg-[#07070A]/70 dark:text-white dark:focus:border-[#D4AF37]"
                        >
                          <option value="AI / ML Collaboration">AI / ML Collaboration</option>
                          <option value="12codes Software Project">12codes Software Project</option>
                          <option value="Research Inquiry">Research Inquiry</option>
                          <option value="General Conversation">General Conversation</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-message"
                          className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                        >
                          Message
                        </label>
                        <textarea
                          id="contact-message"
                          rows={4}
                          required
                          value={formState.message}
                          onChange={(e) =>
                            setFormState((s) => ({ ...s, message: e.target.value }))
                          }
                          placeholder="Share your project scope, role, or research inquiry..."
                          className="mt-1.5 w-full rounded-xl border border-black/15 bg-white/80 px-4 py-2.5 text-sm text-[#0A0A0F] outline-none transition-colors focus:border-[#9E780E] dark:border-white/15 dark:bg-[#07070A]/70 dark:text-white dark:focus:border-[#D4AF37]"
                        />
                      </div>

                      {formError && (
                        <p role="alert" className="text-xs font-medium text-rose-500">
                          {formError}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                        <button
                          type="submit"
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0A0A0F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-[#D4AF37] dark:text-[#07070A] dark:hover:bg-[#E7C86E]"
                        >
                          <Send className="h-4 w-4" />
                          <span>Send Inquiry</span>
                        </button>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                          Direct reply from aadithyan758@gmail.com
                        </span>
                      </div>
                    </form>
                  )}
                </TiltCard>
              </RevealSection>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Executive Footer */}
      <footer className="snap-footer-end border-t border-black/10 py-8 text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={22} animateOnMount={false} />
            <span>© {new Date().getFullYear()} A. Adithyan · Kerala, India</span>
          </div>
          <div className="flex items-center gap-6">
            <a
              href="#projects"
              className="transition-colors hover:text-[#9E780E] dark:hover:text-[#D4AF37]"
            >
              Work
            </a>
            <a
              href="#startup"
              className="transition-colors hover:text-[#9E780E] dark:hover:text-[#D4AF37]"
            >
              12codes
            </a>
            <button
              type="button"
              onClick={() => setCvOpen(true)}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#9E780E] dark:hover:text-[#D4AF37]"
            >
              <Download className="h-3 w-3" />
              <span>Download CV</span>
            </button>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#9E780E] dark:hover:text-[#D4AF37]"
            >
              <Lock className="h-3 w-3" />
              <span>Admin</span>
            </button>
            <a
              href="#top"
              className="font-medium text-[#0A0A0F] transition-colors hover:text-[#9E780E] dark:text-zinc-200 dark:hover:text-[#D4AF37]"
            >
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>

      {/* Project, Certificate & Admin Modals */}
      <ProjectModal
        project={selectedProject}
        actionStatus={
          selectedProject
            ? (() => {
                const slug = parseGitHubRepo(selectedProject.githubUrl);
                return slug ? githubActionsMap[slug] : undefined;
              })()
            : undefined
        }
        actionLoading={githubActionsLoading}
        onClose={() => setSelectedProject(null)}
      />
      <CertificateModal
        certificate={selectedCertificate}
        onClose={() => setSelectedCertificate(null)}
      />
      <AdminPanelModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        adminToken={adminToken}
        onTokenChange={setAdminToken}
        projects={projectsList}
        certificates={certificatesList}
        experiences={experiencesList}
        achievements={achievementsList}
        onRefreshPortfolio={refreshPortfolio}
      />
      <CvModal
        isOpen={cvOpen}
        onClose={() => setCvOpen(false)}
        projects={projectsList}
        experiences={experiencesList}
        achievements={achievementsList}
        certificates={certificatesList}
      />
    </div>
  );
}
