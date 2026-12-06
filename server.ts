import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  createAchievementRecord,
  createCertificateRecord,
  createExperienceRecord,
  createProjectRecord,
  deleteAchievementRecord,
  deleteCertificateRecord,
  deleteExperienceRecord,
  deleteProjectRecord,
  getFullPortfolio,
} from './src/db/portfolioRepo.ts';
import { requireAdminAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  claimInitialAdminCredentials,
  getAdminAuthStatus,
  issueAdminBearerToken,
  updateAdminCredentialsInDb,
  verifyUserIdAndPassword,
} from './src/server/adminAuth.ts';
import {
  assertNonEmptyString,
  parseAchievementPayload,
  parseCertificatePayload,
  parseExperiencePayload,
  parseProjectPayload,
  ValidationError,
} from './src/server/validators.ts';
import { fetchBatchGitHubActionsStatus } from './src/server/githubActions.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function parsePositiveIntId(raw: string): number {
  if (!/^\d+$/.test(raw)) {
    throw new ValidationError('Invalid record ID.');
  }
  const n = Number(raw);
  if (!Number.isSafeInteger(n) || n <= 0) {
    throw new ValidationError('Invalid record ID.');
  }
  return n;
}

function sendRouteError(res: Response, err: unknown) {
  if (err instanceof ValidationError) {
    return res.status(400).json({ error: err.message });
  }
  console.error('API route error:', err);
  return res.status(500).json({ error: 'Unable to complete request. Please try again.' });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Public portfolio feed
  app.get('/api/portfolio', async (_req: Request, res: Response) => {
    try {
      const data = await getFullPortfolio();
      return res.json(data);
    } catch (err) {
      return sendRouteError(res, err);
    }
  });

  // Public GitHub Actions latest workflow status proxy (with strict validation & TTL cache)
  app.get('/api/github/actions-status', async (req: Request, res: Response) => {
    try {
      const reposParam = typeof req.query.repos === 'string' ? req.query.repos : '';
      const rawSlugs = reposParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      if (rawSlugs.length === 0) {
        return res.json({ statuses: {} });
      }

      const statuses = await fetchBatchGitHubActionsStatus(rawSlugs);
      return res.json({ statuses });
    } catch (err) {
      return sendRouteError(res, err);
    }
  });

  // Admin auth status (checks if first-run User ID & Password claim is needed)
  app.get('/api/admin/auth/status', async (_req: Request, res: Response) => {
    try {
      const status = await getAdminAuthStatus();
      return res.json(status);
    } catch (err) {
      return sendRouteError(res, err);
    }
  });

  // One-time atomic first-run User ID + Password claim
  app.post('/api/admin/auth/claim', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const userId = assertNonEmptyString(body.userId, 'User ID', 64);
      if (userId.length < 3) {
        throw new ValidationError('User ID must be at least 3 characters.');
      }
      const password = assertNonEmptyString(body.password, 'Password', 128);
      if (password.length < 8) {
        throw new ValidationError('Password must be at least 8 characters.');
      }

      const result = await claimInitialAdminCredentials(userId, password);
      if (!result.ok) {
        return res.status(409).json({ error: result.reason });
      }
      const token = issueAdminBearerToken(userId);
      return res.status(201).json({ token, userId });
    } catch (err) {
      return sendRouteError(res, err);
    }
  });

  // User ID + Password login
  app.post('/api/admin/auth/login', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const userId = assertNonEmptyString(body.userId, 'User ID', 64);
      const password = assertNonEmptyString(body.password, 'Password', 128);

      const valid = await verifyUserIdAndPassword(userId, password);
      if (!valid) {
        return res.status(401).json({ error: 'Invalid User ID or Password.' });
      }
      const token = issueAdminBearerToken(userId);
      return res.json({ token, userId });
    } catch (err) {
      return sendRouteError(res, err);
    }
  });

  // Verify Bearer token (supports both Credentials token & Firebase Google ID token)
  app.post('/api/admin/auth/verify', requireAdminAuth, (req: AuthRequest, res: Response) => {
    return res.json({ authenticated: true, user: req.adminUser });
  });

  // Update Admin User ID / Password when authenticated
  app.post(
    '/api/admin/auth/update-credentials',
    requireAdminAuth,
    async (req: AuthRequest, res: Response) => {
      try {
        const body = (req.body ?? {}) as Record<string, unknown>;
        const userId = assertNonEmptyString(body.userId, 'New User ID', 64);
        if (userId.length < 3) {
          throw new ValidationError('User ID must be at least 3 characters.');
        }
        const password = assertNonEmptyString(body.password, 'New Password', 128);
        if (password.length < 8) {
          throw new ValidationError('Password must be at least 8 characters.');
        }

        const result = await updateAdminCredentialsInDb(userId, password);
        if (!result.ok) {
          return res.status(400).json({ error: result.reason });
        }
        const token = issueAdminBearerToken(userId);
        return res.json({ token, userId });
      } catch (err) {
        return sendRouteError(res, err);
      }
    }
  );

  // Protected Admin CRUD: Projects
  app.post('/api/admin/projects', requireAdminAuth, async (req: AuthRequest, res: Response) => {
    try {
      const payload = parseProjectPayload((req.body ?? {}) as Record<string, unknown>);
      const created = await createProjectRecord(payload);
      return res.status(201).json({ item: created });
    } catch (err) {
      return sendRouteError(res, err);
    }
  });

  app.delete('/api/admin/projects/:id', requireAdminAuth, async (req: AuthRequest, res: Response) => {
    try {
      const id = parsePositiveIntId(String(req.params.id ?? ''));
      const deleted = await deleteProjectRecord(id);
      if (!deleted) return res.status(404).json({ error: 'Project not found.' });
      return res.json({ deletedId: id });
    } catch (err) {
      return sendRouteError(res, err);
    }
  });

  // Protected Admin CRUD: Certificates
  app.post('/api/admin/certificates', requireAdminAuth, async (req: AuthRequest, res: Response) => {
    try {
      const payload = parseCertificatePayload((req.body ?? {}) as Record<string, unknown>);
      const created = await createCertificateRecord(payload);
      return res.status(201).json({ item: created });
    } catch (err) {
      return sendRouteError(res, err);
    }
  });

  app.delete(
    '/api/admin/certificates/:id',
    requireAdminAuth,
    async (req: AuthRequest, res: Response) => {
      try {
        const id = parsePositiveIntId(String(req.params.id ?? ''));
        const deleted = await deleteCertificateRecord(id);
        if (!deleted) return res.status(404).json({ error: 'Certificate not found.' });
        return res.json({ deletedId: id });
      } catch (err) {
        return sendRouteError(res, err);
      }
    }
  );

  // Protected Admin CRUD: Internships & Experience
  app.post('/api/admin/experiences', requireAdminAuth, async (req: AuthRequest, res: Response) => {
    try {
      const payload = parseExperiencePayload((req.body ?? {}) as Record<string, unknown>);
      const created = await createExperienceRecord(payload);
      return res.status(201).json({ item: created });
    } catch (err) {
      return sendRouteError(res, err);
    }
  });

  app.delete(
    '/api/admin/experiences/:id',
    requireAdminAuth,
    async (req: AuthRequest, res: Response) => {
      try {
        const id = parsePositiveIntId(String(req.params.id ?? ''));
        const deleted = await deleteExperienceRecord(id);
        if (!deleted) return res.status(404).json({ error: 'Experience entry not found.' });
        return res.json({ deletedId: id });
      } catch (err) {
        return sendRouteError(res, err);
      }
    }
  );

  // Protected Admin CRUD: Achievements & Publications
  app.post('/api/admin/achievements', requireAdminAuth, async (req: AuthRequest, res: Response) => {
    try {
      const payload = parseAchievementPayload((req.body ?? {}) as Record<string, unknown>);
      const created = await createAchievementRecord(payload);
      return res.status(201).json({ item: created });
    } catch (err) {
      return sendRouteError(res, err);
    }
  });

  app.delete(
    '/api/admin/achievements/:id',
    requireAdminAuth,
    async (req: AuthRequest, res: Response) => {
      try {
        const id = parsePositiveIntId(String(req.params.id ?? ''));
        const deleted = await deleteAchievementRecord(id);
        if (!deleted) return res.status(404).json({ error: 'Achievement entry not found.' });
        return res.json({ deletedId: id });
      } catch (err) {
        return sendRouteError(res, err);
      }
    }
  );

  // Mount Vite middleware in development, static dist/ in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
