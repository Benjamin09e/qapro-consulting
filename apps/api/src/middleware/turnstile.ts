import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { AppError } from './errorHandler';

export async function verifyAntiSpam(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const honeypot = req.body?.website;
  if (typeof honeypot === 'string' && honeypot.length > 0) {
    next(new AppError(400, 'Requête rejetée'));
    return;
  }

  if (env.TURNSTILE_SECRET_KEY) {
    const token = req.body?.turnstileToken;
    if (!token) {
      next(new AppError(400, 'Vérification anti-bot requise'));
      return;
    }
    try {
      const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          secret: env.TURNSTILE_SECRET_KEY,
          response: String(token),
        }),
      });
      const data = (await resp.json()) as { success?: boolean };
      if (!data.success) {
        next(new AppError(400, 'Échec de la vérification Turnstile'));
        return;
      }
    } catch {
      next(new AppError(502, 'Erreur de vérification anti-bot'));
      return;
    }
  }

  next();
}
