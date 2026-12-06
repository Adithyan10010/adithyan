import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MinusCircle,
  Star,
  Workflow,
  XCircle,
} from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import {
  formatRelativeBuildTime,
  formatStarCount,
  type GitHubActionStatus,
} from '../utils/githubActions';

interface GitHubActionBadgeProps {
  status?: GitHubActionStatus;
  loading?: boolean;
  variant?: 'inline' | 'modal';
}

export function GitHubActionBadge({
  status,
  loading = false,
  variant = 'inline',
}: GitHubActionBadgeProps) {
  const prefersReduced = useReducedMotion();

  if (loading && !status) {
    return (
      <span
        aria-live="polite"
        className="inline-flex items-center gap-1 whitespace-nowrap font-mono text-[11px] font-medium text-zinc-500 dark:text-zinc-400"
      >
        <Loader2
          className={`h-3 w-3 ${prefersReduced ? '' : 'animate-spin'}`}
          aria-hidden="true"
        />
        <span>Checking CI…</span>
      </span>
    );
  }

  if (!status) return null;

  const relTime = formatRelativeBuildTime(status.updatedAt);
  const titleParts = [
    status.workflowName ? `Workflow: ${status.workflowName}` : 'GitHub Actions',
    status.branch ? `Branch: ${status.branch}` : null,
    relTime ? `Updated ${relTime}` : null,
    status.state === 'no_runs'
      ? 'No workflow runs recorded yet in GitHub Actions'
      : null,
  ].filter(Boolean);

  let toneClass = 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200';
  let Icon = Workflow;

  if (status.state === 'passing') {
    toneClass =
      'text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300';
    Icon = CheckCircle2;
  } else if (status.state === 'failing') {
    toneClass =
      'text-rose-700 hover:text-rose-800 dark:text-rose-400 dark:hover:text-rose-300';
    Icon = XCircle;
  } else if (status.state === 'running') {
    toneClass =
      'text-[#9E780E] hover:text-[#7D5E0A] dark:text-[#E7C86E] dark:hover:text-[#F4DE9A]';
    Icon = Loader2;
  } else if (status.state === 'neutral') {
    toneClass = 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200';
    Icon = MinusCircle;
  } else if (status.state === 'unavailable') {
    toneClass = 'text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200';
    Icon = AlertCircle;
  }

  const labelText =
    variant === 'modal' && status.workflowName && status.state !== 'no_runs'
      ? `${status.label} · ${status.workflowName}${relTime ? ` (${relTime})` : ''}`
      : status.label;

  const stargazersUrl = `${status.repoUrl}/stargazers`;
  const hasStars = typeof status.stars === 'number' && Number.isFinite(status.stars);

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <a
        href={status.runUrl}
        target="_blank"
        rel="noopener noreferrer"
        title={titleParts.join(' · ')}
        aria-label={`GitHub Actions status for ${status.repo}: ${labelText}`}
        className={`inline-flex items-center gap-1 whitespace-nowrap font-mono text-[11px] font-medium transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/70 ${toneClass}`}
      >
        <Icon
          className={`h-3 w-3 shrink-0 ${
            status.state === 'running' && !prefersReduced ? 'animate-spin' : ''
          }`}
          aria-hidden="true"
        />
        <span>{labelText}</span>
      </a>
      {hasStars && (
        <a
          href={stargazersUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={`${status.stars!.toLocaleString()} GitHub stars on ${status.repo}`}
          aria-label={`${status.stars} stars on GitHub for ${status.repo}`}
          className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#9E780E]/25 bg-[#9E780E]/[0.07] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#9E780E] transition-colors hover:border-[#9E780E]/55 hover:bg-[#9E780E]/15 dark:border-[#D4AF37]/25 dark:bg-[#D4AF37]/10 dark:text-[#E7C86E] dark:hover:border-[#D4AF37]/55 dark:hover:bg-[#D4AF37]/20"
        >
          <Star className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />
          <span>
            {formatStarCount(status.stars!)}{' '}
            {status.stars === 1 ? 'star' : 'stars'}
          </span>
        </a>
      )}
    </span>
  );
}
