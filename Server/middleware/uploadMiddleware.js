import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';

// Serverless-safe uploads directory: Vercel has a read-only /var/task filesystem
export const uploadDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'darshanease-uploads')
  : path.join(process.cwd(), 'uploads');

const ensureUploadDir = () => {
  try {
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
  } catch {
    // Gracefully fallback if directory creation is restricted
  }
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    ensureUploadDir();
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '.jpg').toLowerCase();
    const safeName = `temple-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, safeName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp|svg/;
  const extOk = allowed.test(path.extname(file.originalname || '').toLowerCase());
  const mimeOk = allowed.test(file.mimetype || '');
  if (extOk && mimeOk) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, PNG, WEBP, or SVG image files are permitted'));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 4 * 1024 * 1024 },
});

export default upload;
