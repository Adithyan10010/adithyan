import crypto from 'crypto';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { adminCredentials } from '../db/schema.ts';

// Session signing key with secure in-memory randomBytes fallback (per security guidelines)
const RUNTIME_SIGNING_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.trim().length >= 16
    ? process.env.ADMIN_SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const PRIMARY_KEY = 'primary';

function timingSafeTextEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPasswordScrypt(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

export function isEnvAdminConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_USER_ID?.trim() && process.env.ADMIN_PASSWORD?.trim()
  );
}

export async function getAdminAuthStatus(): Promise<{
  needsSetup: boolean;
  envConfigured: boolean;
}> {
  if (isEnvAdminConfigured()) {
    return { needsSetup: false, envConfigured: true };
  }
  try {
    const rows = await db
      .select({ key: adminCredentials.key })
      .from(adminCredentials)
      .where(eq(adminCredentials.key, PRIMARY_KEY))
      .limit(1);
    return {
      needsSetup: rows.length === 0,
      envConfigured: false,
    };
  } catch (error) {
    console.error('Admin status query failed:', error);
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
}

export async function claimInitialAdminCredentials(
  userId: string,
  password: string
): Promise<{ ok: boolean; reason?: string }> {
  if (isEnvAdminConfigured()) {
    return { ok: false, reason: 'Admin credentials are managed via environment configuration.' };
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPasswordScrypt(password, salt);

  try {
    const inserted = await db
      .insert(adminCredentials)
      .values({
        key: PRIMARY_KEY,
        userId,
        passwordHash,
        salt,
      })
      .onConflictDoNothing({ target: adminCredentials.key })
      .returning({ key: adminCredentials.key });

    if (inserted.length === 0) {
      return { ok: false, reason: 'Admin credentials have already been claimed.' };
    }
    return { ok: true };
  } catch (error) {
    console.error('Claim admin credentials failed:', error);
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
}

export async function verifyUserIdAndPassword(
  userId: string,
  password: string
): Promise<boolean> {
  const envUser = process.env.ADMIN_USER_ID?.trim();
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envUser && envPass) {
    return timingSafeTextEqual(userId, envUser) && timingSafeTextEqual(password, envPass);
  }

  try {
    const [row] = await db
      .select()
      .from(adminCredentials)
      .where(eq(adminCredentials.key, PRIMARY_KEY))
      .limit(1);

    if (!row) return false;
    const candidateHash = hashPasswordScrypt(password, row.salt);
    const hashBufA = Buffer.from(candidateHash, 'hex');
    const hashBufB = Buffer.from(row.passwordHash, 'hex');
    if (hashBufA.length !== hashBufB.length) return false;

    return timingSafeTextEqual(userId, row.userId) && crypto.timingSafeEqual(hashBufA, hashBufB);
  } catch (error) {
    console.error('Admin credential verification failed:', error);
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
}

export async function updateAdminCredentialsInDb(
  newUserId: string,
  newPassword: string
): Promise<{ ok: boolean; reason?: string }> {
  if (isEnvAdminConfigured()) {
    return {
      ok: false,
      reason: 'Environment secrets ADMIN_USER_ID / ADMIN_PASSWORD override database credentials.',
    };
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPasswordScrypt(newPassword, salt);

  try {
    await db
      .insert(adminCredentials)
      .values({
        key: PRIMARY_KEY,
        userId: newUserId,
        passwordHash,
        salt,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: adminCredentials.key,
        set: {
          userId: newUserId,
          passwordHash,
          salt,
          updatedAt: new Date(),
        },
      });
    return { ok: true };
  } catch (error) {
    console.error('Update admin credentials failed:', error);
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
}

export function issueAdminBearerToken(userId: string): string {
  const payload = {
    sub: userId,
    role: 'admin',
    exp: Date.now() + 12 * 60 * 60 * 1000, // 12h expiry
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', RUNTIME_SIGNING_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

export function verifyAdminBearerToken(token: string): { userId: string } | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const payloadB64 = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!payloadB64 || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', RUNTIME_SIGNING_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      sub?: string;
      role?: string;
      exp?: number;
    };
    if (
      parsed.role !== 'admin' ||
      typeof parsed.sub !== 'string' ||
      typeof parsed.exp !== 'number' ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return { userId: parsed.sub };
  } catch {
    return null;
  }
}
