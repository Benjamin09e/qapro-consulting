import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from './errorHandler';

export const ADMIN_COOKIE_NAME = 'qapro_admin_token';

export interface AuthUser {
  sub: string;
  email: string;
  role: 'admin';
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

function readCookie(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  let token: string | null = null;

  if (header && header.startsWith('Bearer ')) {
    token = header.slice('Bearer '.length).trim();
  } else {
    token = readCookie(req.headers.cookie, ADMIN_COOKIE_NAME);
  }

  if (!token) {
    next(new AppError(401, 'Authentification requise'));
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as AuthUser;
    if (payload.role !== 'admin') {
      next(new AppError(403, 'Accès refusé'));
      return;
    }
    req.user = payload;
    next();
  } catch {
    next(new AppError(401, 'Jeton invalide ou expiré'));
  }
}
