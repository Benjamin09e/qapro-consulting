import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { CV_ALLOWED_MIME, CV_MAX_SIZE_BYTES } from '@qapro/shared';
import { env } from '../config/env';

const uploadDir = path.resolve(env.UPLOAD_DIR);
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
      cb(new Error('Seuls les fichiers PDF (max 5 Mo) sont acceptés.'));
      return;
    }
    cb(null, true);
  },
});
