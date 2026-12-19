import fs from 'node:fs/promises';
import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { ZodError } from 'zod';
import { logger } from '../config/logger';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (req.file?.path) {
    void fs.unlink(req.file.path).catch(() => undefined);
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation error',
      issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(413).json({ error: 'Le fichier CV dépasse la taille maximale autorisée (5 Mo).' });
      return;
    }
    res.status(400).json({ error: `Erreur d’upload du fichier (${err.code}).` });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({ error: 'Identifiant invalide' });
    return;
  }

  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 11000
  ) {
    res.status(409).json({ error: 'Une ressource identique existe déjà.' });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message, details: err.details });
    return;
  }

  if (err instanceof Error && err.message.includes('PDF')) {
    res.status(400).json({ error: err.message });
    return;
  }

  logger.error({ err }, 'Unhandled API error');
  res.status(500).json({ error: 'Internal server error' });
}
