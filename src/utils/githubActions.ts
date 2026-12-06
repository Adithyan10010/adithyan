export type GitHubActionState =
  | 'loading'
  | 'passing'
  | 'failing'
  | 'running'
  | 'neutral'
  | 'no_runs'
  | 'unavailable';

export interface GitHubActionStatus {
  repo: string;
  state: Exclude<GitHubActionState, 'loading'>;
  label: string;
  workflowName: string | null;
  branch: string | null;
  runUrl: string;
  repoUrl: string;
  stars: number | null;
  updatedAt: string | null;
  conclusion: string | null;
  runStatus: string | null;
}

export function formatStarCount(stars: number): string {
  if (stars >= 1000) {
    const compact = (stars / 1000).toFixed(stars >= 10000 ? 0 : 1);
    return `${compact.replace(/\.0$/, '')}k`;
  }
  return String(stars);
}

const SEGMENT_RE = /^[A-Za-z0-9_.-]{1,100}$/;

/**
 * Extracts `owner/repo` from a GitHub repository URL.
 * Returns null for profile URLs (e.g. https://github.com/Adithyan10010) or non-GitHub links.
 */
export function parseGitHubRepo(githubUrl?: string | null): string | null {
  if (!githubUrl) return null;
  try {
    const parsed = new URL(githubUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const host = parsed.hostname.toLowerCase();
    if (host !== 'github.com' && host !== 'www.github.com') return null;

    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.length < 2) return null;

    const owner = segments[0];
    const repo = segments[1].replace(/\.git$/i, '');

    if (
      !SEGMENT_RE.test(owner) ||
      !SEGMENT_RE.test(repo) ||
      owner === '.' ||
      owner === '..' ||
      repo === '.' ||
      repo === '..'
    ) {
      return null;
    }

    // Ignore special non-repo GitHub paths such as /orgs/<name> or /users/<name>
    if (owner.toLowerCase() === 'orgs' || owner.toLowerCase() === 'users') {
      return null;
    }

    return `${owner}/${repo}`;
  } catch {
    return null;
  }
}

export function formatRelativeBuildTime(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const ms = Date.parse(isoDate);
  if (Number.isNaN(ms)) return null;

  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;

  return new Date(ms).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
