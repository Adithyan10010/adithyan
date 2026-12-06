import type { GitHubActionStatus } from '../utils/githubActions.ts';

const REPO_SLUG_RE = /^([A-Za-z0-9_.-]{1,100})\/([A-Za-z0-9_.-]{1,100})$/;
const CACHE_TTL_MS = 5 * 60 * 1000;
const ERROR_CACHE_TTL_MS = 60 * 1000;
const MAX_REPOS_PER_REQUEST = 15;

interface CacheEntry {
  expiresAt: number;
  data: GitHubActionStatus;
}

const actionsCache = new Map<string, CacheEntry>();

interface GitHubWorkflowRunApi {
  name?: string | null;
  status?: string | null;
  conclusion?: string | null;
  html_url?: string | null;
  updated_at?: string | null;
  head_branch?: string | null;
}

interface GitHubActionsRunsApiResponse {
  total_count?: number;
  workflow_runs?: GitHubWorkflowRunApi[];
}

interface GitHubRepoApiResponse {
  stargazers_count?: number;
  html_url?: string | null;
}

export function validateRepoSlug(raw: string): { owner: string; repo: string; full: string } | null {
  const trimmed = raw.trim();
  const match = REPO_SLUG_RE.exec(trimmed);
  if (!match) return null;
  const [, owner, repo] = match;
  if (owner === '.' || owner === '..' || repo === '.' || repo === '..') return null;
  return { owner, repo, full: `${owner}/${repo}` };
}

function safeGitHubRunUrl(candidate: string | null | undefined, owner: string, repo: string): string {
  const fallback = `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions`;
  if (!candidate) return fallback;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' && parsed.hostname === 'github.com') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function safeGitHubRepoUrl(candidate: string | null | undefined, owner: string, repo: string): string {
  const fallback = `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  if (!candidate) return fallback;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' && parsed.hostname === 'github.com') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function mapWorkflowRunToStatus(
  owner: string,
  repo: string,
  payload: GitHubActionsRunsApiResponse,
  stars: number | null,
  repoUrl: string
): GitHubActionStatus {
  const full = `${owner}/${repo}`;
  const fallbackActionsUrl = `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions`;
  const runs = Array.isArray(payload.workflow_runs) ? payload.workflow_runs : [];

  if (runs.length === 0) {
    return {
      repo: full,
      state: 'no_runs',
      label: 'No CI runs',
      workflowName: null,
      branch: null,
      runUrl: fallbackActionsUrl,
      repoUrl,
      stars,
      updatedAt: null,
      conclusion: null,
      runStatus: null,
    };
  }

  const latest = runs[0];
  const runStatus = typeof latest.status === 'string' ? latest.status.toLowerCase() : null;
  const conclusion = typeof latest.conclusion === 'string' ? latest.conclusion.toLowerCase() : null;
  const workflowName = typeof latest.name === 'string' && latest.name.trim() ? latest.name.trim() : 'Workflow';
  const branch = typeof latest.head_branch === 'string' && latest.head_branch.trim() ? latest.head_branch.trim() : null;
  const updatedAt = typeof latest.updated_at === 'string' ? latest.updated_at : null;
  const runUrl = safeGitHubRunUrl(latest.html_url, owner, repo);

  if (
    runStatus === 'queued' ||
    runStatus === 'in_progress' ||
    runStatus === 'waiting' ||
    runStatus === 'requested' ||
    runStatus === 'pending'
  ) {
    return {
      repo: full,
      state: 'running',
      label: 'Build running',
      workflowName,
      branch,
      runUrl,
      repoUrl,
      stars,
      updatedAt,
      conclusion,
      runStatus,
    };
  }

  if (conclusion === 'success') {
    return {
      repo: full,
      state: 'passing',
      label: 'Build passing',
      workflowName,
      branch,
      runUrl,
      repoUrl,
      stars,
      updatedAt,
      conclusion,
      runStatus,
    };
  }

  if (conclusion === 'failure' || conclusion === 'timed_out' || conclusion === 'action_required') {
    return {
      repo: full,
      state: 'failing',
      label: conclusion === 'timed_out' ? 'Build timed out' : 'Build failing',
      workflowName,
      branch,
      runUrl,
      repoUrl,
      stars,
      updatedAt,
      conclusion,
      runStatus,
    };
  }

  const neutralLabel = conclusion
    ? `Build ${conclusion.replace(/_/g, ' ')}`
    : 'Build completed';

  return {
    repo: full,
    state: 'neutral',
    label: neutralLabel,
    workflowName,
    branch,
    runUrl,
    repoUrl,
    stars,
    updatedAt,
    conclusion,
    runStatus,
  };
}

async function fetchSingleRepoStatus(owner: string, repo: string): Promise<GitHubActionStatus> {
  const full = `${owner}/${repo}`;
  const now = Date.now();
  const cached = actionsCache.get(full);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const runsApiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/runs?per_page=1`;
  const repoApiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'adithyan-portfolio-app',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const fallbackRepoUrl = `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const fallbackActionsUrl = `${fallbackRepoUrl}/actions`;

  try {
    const [runsRes, repoRes] = await Promise.all([
      fetch(runsApiUrl, {
        headers,
        signal: AbortSignal.timeout(6000),
      }),
      fetch(repoApiUrl, {
        headers,
        signal: AbortSignal.timeout(6000),
      }).catch(() => null),
    ]);

    let stars: number | null = null;
    let repoUrl = fallbackRepoUrl;
    if (repoRes && repoRes.ok) {
      const repoPayload = (await repoRes.json()) as GitHubRepoApiResponse;
      if (
        typeof repoPayload.stargazers_count === 'number' &&
        Number.isFinite(repoPayload.stargazers_count) &&
        repoPayload.stargazers_count >= 0
      ) {
        stars = Math.floor(repoPayload.stargazers_count);
      }
      repoUrl = safeGitHubRepoUrl(repoPayload.html_url, owner, repo);
    }

    if (!runsRes.ok) {
      const unavailable: GitHubActionStatus = {
        repo: full,
        state: 'unavailable',
        label: runsRes.status === 404 ? 'Repo unavailable' : 'CI unavailable',
        workflowName: null,
        branch: null,
        runUrl: fallbackActionsUrl,
        repoUrl,
        stars,
        updatedAt: null,
        conclusion: null,
        runStatus: null,
      };
      actionsCache.set(full, {
        expiresAt: now + ERROR_CACHE_TTL_MS,
        data: unavailable,
      });
      return unavailable;
    }

    const payload = (await runsRes.json()) as GitHubActionsRunsApiResponse;
    const mapped = mapWorkflowRunToStatus(owner, repo, payload, stars, repoUrl);
    actionsCache.set(full, {
      expiresAt: now + CACHE_TTL_MS,
      data: mapped,
    });
    return mapped;
  } catch {
    const unavailable: GitHubActionStatus = {
      repo: full,
      state: 'unavailable',
      label: 'CI unavailable',
      workflowName: null,
      branch: null,
      runUrl: fallbackActionsUrl,
      repoUrl: fallbackRepoUrl,
      stars: null,
      updatedAt: null,
      conclusion: null,
      runStatus: null,
    };
    actionsCache.set(full, {
      expiresAt: now + ERROR_CACHE_TTL_MS,
      data: unavailable,
    });
    return unavailable;
  }
}

export async function fetchBatchGitHubActionsStatus(
  repoSlugs: string[]
): Promise<Record<string, GitHubActionStatus>> {
  const uniqueValidated = new Map<string, { owner: string; repo: string }>();

  for (const raw of repoSlugs) {
    if (uniqueValidated.size >= MAX_REPOS_PER_REQUEST) break;
    const valid = validateRepoSlug(raw);
    if (valid && !uniqueValidated.has(valid.full)) {
      uniqueValidated.set(valid.full, { owner: valid.owner, repo: valid.repo });
    }
  }

  const entries = await Promise.all(
    Array.from(uniqueValidated.entries()).map(async ([full, { owner, repo }]) => {
      const status = await fetchSingleRepoStatus(owner, repo);
      return [full, status] as const;
    })
  );

  return Object.fromEntries(entries);
}
