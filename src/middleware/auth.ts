import type { NextFunction, Request, Response } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { getOrCreateUser } from '../db/users.ts';
import { verifyAdminBearerToken } from '../server/adminAuth.ts';

const OWNER_EMAIL = 'aadithyan758@gmail.com';

export interface AuthRequest extends Request {
  adminUser?: {
    uid: string;
    email?: string;
    method: 'credentials' | 'firebase';
  };
}

export const requireAdminAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Sign-in required.' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: Missing token.' });
  }

  // 1. Check signed server Admin Bearer token (User ID + Password session)
  const credSession = verifyAdminBearerToken(token);
  if (credSession) {
    req.adminUser = {
      uid: credSession.userId,
      method: 'credentials',
    };
    return next();
  }

  // 2. Otherwise verify Firebase ID token and link user record in PostgreSQL
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = (decoded.email || '').toLowerCase();
    await getOrCreateUser(decoded.uid, email || decoded.uid);

    if (email !== OWNER_EMAIL) {
      return res.status(403).json({
        error: 'Forbidden: Only the portfolio owner account can modify records.',
      });
    }

    req.adminUser = {
      uid: decoded.uid,
      email,
      method: 'firebase',
    };
    return next();
  } catch (error) {
    console.error('Admin auth verification failed:', error);
    return res.status(401).json({ error: 'Unauthorized: Session expired or invalid.' });
  }
};
