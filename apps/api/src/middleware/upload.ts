import fs from 'node:fs';
import fsPromises from 'node:fs/promises';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { CV_ALLOWED_MIME, CV_MAX_SIZE_BYTES } from '@qapro/shared';
import { env } from '../config/env';
import { AppError } from './errorHandler';

export const uploadDir = path.resolve(env.UPLOAD_DIR);
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}-${safeName}`);
  },
});

export const uploadCv = multer({
  storage,
  limits: { fileSize: CV_MAX_SIZE_BYTES },
  fileFilter: (_req, file, cb) => {
    if (!(CV_ALLOWED_MIME as readonly string[]).includes(file.mimetype)) {
      cb(new AppError(400, 'Seuls les fichiers PDF (max 5 Mo) sont acceptés.'));
      return;
    }
    cb(null, true);
  },
});

const PDF_MAGIC = Buffer.from('%PDF-', 'ascii');

export async function verifyPdfMagicBytes(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  if (!req.file?.path) {
    next();
    return;
  }

  let handle: fsPromises.FileHandle | undefined;
  try {
    handle = await fsPromises.open(req.file.path, 'r');
    const header = Buffer.alloc(PDF_MAGIC.length);
    const { bytesRead } = await handle.read(header, 0, PDF_MAGIC.length, 0);
    if (bytesRead < PDF_MAGIC.length || !header.equals(PDF_MAGIC)) {
      next(new AppError(400, 'Le fichier fourni n’est pas un document PDF valide.'));
      return;
    }
    next();
  } catch (err) {
    next(err);
  } finally {
    await handle?.close().catch(() => undefined);
  }
}
