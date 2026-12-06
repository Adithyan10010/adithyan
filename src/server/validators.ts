export function assertNonEmptyString(
  val: unknown,
  field: string,
  maxLen = 240
): string {
  if (typeof val !== 'string') {
    throw new ValidationError(`${field} must be a text string.`);
  }
  const trimmed = val.trim();
  if (!trimmed) {
    throw new ValidationError(`${field} is required.`);
  }
  if (trimmed.length > maxLen) {
    throw new ValidationError(`${field} exceeds ${maxLen} characters.`);
  }
  return trimmed;
}

export function assertOptionalString(
  val: unknown,
  field: string,
  maxLen = 240
): string | null {
  if (val === undefined || val === null || val === '') {
    return null;
  }
  if (typeof val !== 'string') {
    throw new ValidationError(`${field} must be a text string.`);
  }
  const trimmed = val.trim();
  if (!trimmed) return null;
  if (trimmed.length > maxLen) {
    throw new ValidationError(`${field} exceeds ${maxLen} characters.`);
  }
  return trimmed;
}

export function sanitizeSafeUrl(
  val: unknown,
  field: string,
  required = true
): string | null {
  if (val === undefined || val === null || val === '') {
    if (required) {
      throw new ValidationError(`${field} is required.`);
    }
    return null;
  }
  if (typeof val !== 'string') {
    throw new ValidationError(`${field} must be a valid URL string.`);
  }
  const trimmed = val.trim();
  if (!trimmed) {
    if (required) {
      throw new ValidationError(`${field} is required.`);
    }
    return null;
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new ValidationError(`${field} must use http://, https://, or a /assets path.`);
    }
    return parsed.toString();
  } catch (err) {
    if (err instanceof ValidationError) throw err;
    throw new ValidationError(`${field} must be a valid URL.`);
  }
}

export function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'item'}-${suffix}`;
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function parseProjectPayload(body: Record<string, unknown>) {
  const categoryRaw = assertNonEmptyString(body.category, 'Category', 20);
  if (categoryRaw !== 'ml' && categoryRaw !== 'web' && categoryRaw !== 'edge') {
    throw new ValidationError('Category must be ml, web, or edge.');
  }

  const visualRaw =
    typeof body.visualType === 'string' && body.visualType.trim()
      ? body.visualType.trim()
      : 'marketing-ml';
  const allowedVisuals = new Set([
    'swasthscribe',
    'noteflow',
    'marketing-ml',
    'landslide',
    'plant-leaf',
  ]);
  const visualType = allowedVisuals.has(visualRaw) ? visualRaw : 'marketing-ml';

  let techStack: string[] = [];
  if (Array.isArray(body.techStack)) {
    techStack = body.techStack
      .filter((t): t is string => typeof t === 'string')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 12);
  } else if (typeof body.techStack === 'string') {
    techStack = body.techStack
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 12);
  }
  if (techStack.length === 0) {
    throw new ValidationError('Provide at least one technology in Tech Stack.');
  }

  const title = assertNonEmptyString(body.title, 'Project title', 120);
  return {
    slug: slugify(title),
    title,
    subtitle: assertNonEmptyString(body.subtitle, 'Subtitle', 160),
    category: categoryRaw,
    categoryLabel: assertNonEmptyString(body.categoryLabel, 'Category label', 80),
    summary: assertNonEmptyString(body.summary, 'Summary', 600),
    problem: assertNonEmptyString(body.problem, 'Problem statement', 800),
    approach: assertNonEmptyString(body.approach, 'Technical approach', 800),
    outcome: assertNonEmptyString(body.outcome, 'Outcome', 800),
    techStack,
    githubUrl: sanitizeSafeUrl(body.githubUrl, 'GitHub URL', false) ?? '',
    paperUrl: sanitizeSafeUrl(body.paperUrl, 'Paper URL', false),
    visualType,
  };
}

export function parseCertificatePayload(body: Record<string, unknown>) {
  const fileTypeRaw =
    typeof body.fileType === 'string' && body.fileType.trim() ? body.fileType.trim() : 'pdf';
  if (fileTypeRaw !== 'image' && fileTypeRaw !== 'pdf') {
    throw new ValidationError('File type must be image or pdf.');
  }

  const title = assertNonEmptyString(body.title, 'Certificate title', 160);
  return {
    slug: slugify(title),
    title,
    category: assertNonEmptyString(body.category, 'Category', 80),
    issuer: assertNonEmptyString(body.issuer, 'Issuer', 140),
    dateLabel: assertNonEmptyString(body.dateLabel, 'Date', 80),
    credentialId: assertOptionalString(body.credentialId, 'Credential ID', 80),
    description: assertNonEmptyString(body.description, 'Description', 700),
    fileUrl: sanitizeSafeUrl(body.fileUrl, 'Certificate URL', true) as string,
    fileType: fileTypeRaw,
  };
}

export function parseExperiencePayload(body: Record<string, unknown>) {
  const role = assertNonEmptyString(body.role, 'Role', 120);
  return {
    slug: slugify(role),
    period: assertNonEmptyString(body.period, 'Period', 60),
    role,
    organization: assertNonEmptyString(body.organization, 'Organization', 140),
    location: assertNonEmptyString(body.location, 'Location', 100),
    description: assertNonEmptyString(body.description, 'Description', 800),
    highlight: assertOptionalString(body.highlight, 'Key outcome', 200),
    isFeatured: Boolean(body.isFeatured),
  };
}

export function parseAchievementPayload(body: Record<string, unknown>) {
  const title = assertNonEmptyString(body.title, 'Title', 180);
  return {
    slug: slugify(title),
    title,
    category: assertNonEmptyString(body.category, 'Category', 80),
    issuer: assertNonEmptyString(body.issuer, 'Issuer / Venue', 140),
    dateLabel: assertNonEmptyString(body.dateLabel, 'Date', 80),
    description: assertNonEmptyString(body.description, 'Description', 800),
    linkUrl: sanitizeSafeUrl(body.linkUrl, 'Link URL', false),
    documentId: assertOptionalString(body.documentId, 'Document ID', 80),
    isPublication: Boolean(body.isPublication),
  };
}
