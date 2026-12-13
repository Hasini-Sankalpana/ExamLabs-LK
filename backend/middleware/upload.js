import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { env, ROOT_DIR } from '../config/env.js';
import { badRequest } from '../utils/httpError.js';

fs.mkdirSync(env.uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.uploadsDir),
  filename: (_req, file, cb) => {
    const safe = path.basename(file.originalname).replace(/[^\w.\- ()]/g, '_');
    cb(null, `${Date.now()}-${safe}`);
  },
});

export const uploadItemFiles = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') return cb(null, true);
    cb(badRequest('Only PDF files can be uploaded'));
  },
}).fields([
  { name: 'file', maxCount: 1 },
  { name: 'markingSchemeFile', maxCount: 1 },
]);

/** Path stored in the DB, e.g. "uploads/123-paper.pdf" (same format as before). */
export const toStoredPath = (file) => (file ? `uploads/${file.filename}` : null);

/** True when a stored upload path points to a file that exists inside uploads/. */
export const storedFileExists = (storedPath) => {
  if (!storedPath) return false;
  const absolute = path.resolve(ROOT_DIR, storedPath.replace(/\\/g, '/'));
  return absolute.startsWith(env.uploadsDir + path.sep) && fs.existsSync(absolute);
};

/** Deletes a previously stored upload, ignoring missing files and refusing paths outside uploads/. */
export const removeStoredFile = async (storedPath) => {
  if (!storedPath) return;
  const absolute = path.resolve(ROOT_DIR, storedPath.replace(/\\/g, '/'));
  if (!absolute.startsWith(env.uploadsDir + path.sep)) return;
  try {
    await fs.promises.rm(absolute, { force: true });
  } catch (err) {
    console.error('Could not delete file', absolute, err);
  }
};
