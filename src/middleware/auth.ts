import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { getOrCreateUser } from '../db/users.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

function getAllowedOwnerEmails(): Set<string> {
  const configured = (process.env.OWNER_ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const notificationEmail = (process.env.SURVEY_NOTIFICATION_EMAIL || '').trim().toLowerCase();
  const allowed = new Set<string>([
    'goodyvesta@gmail.com',
    'e44162425@gmail.com',
    ...configured,
  ]);
  if (notificationEmail) {
    allowed.add(notificationEmail);
  }
  return allowed;
}

export const requireOwnerAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    const email = (decodedToken.email || '').trim().toLowerCase();
    const emailVerified = Boolean(decodedToken.email_verified);

    if (!email || !emailVerified) {
      return res.status(403).json({ error: 'Verified owner email required.' });
    }

    const allowedOwners = getAllowedOwnerEmails();
    if (!allowedOwners.has(email)) {
      return res.status(403).json({ error: 'You do not have permission to view submissions.' });
    }

    await getOrCreateUser(decodedToken.uid, email);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Error verifying owner Firebase ID token:', error);
    return res.status(401).json({ error: 'Invalid or expired authentication session.' });
  }
};
