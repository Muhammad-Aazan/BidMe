import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';
import { ApiError } from '../utils/apiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const privateUploadDir = isServerless
  ? path.join('/tmp', 'uploads', 'private')
  : path.resolve(__dirname, '../uploads/private');

try {
  if (!fs.existsSync(privateUploadDir)) {
    fs.mkdirSync(privateUploadDir, { recursive: true });
  }
} catch {
  // Graceful fallback for read-only environments
}

// Memory storage for images/videos sent to Cloudinary
const memoryStorage = multer.memoryStorage();

// File filter for images and videos
const mediaFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/svg+xml',
    'video/mp4',
    'video/webm',
    'video/quicktime'
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      ApiError.badRequest(
        `Invalid file type (${file.mimetype}). Allowed types: JPEG, PNG, WEBP, GIF, SVG, MP4, WEBM, MOV`
      ),
      false
    );
  }
};

export const uploadMedia = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB max for images/videos
  },
  fileFilter: mediaFilter
});

// Disk storage for private software/source code files (NEVER served publicly)
const privateDiskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, privateUploadDir);
  },
  filename: (req, file, cb) => {
    const safeExt = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${uuidv4()}${safeExt}`;
    cb(null, uniqueName);
  }
});

const softwareFileFilter = (req, file, cb) => {
  const allowedExtensions = [
    '.zip',
    '.tar',
    '.gz',
    '.tgz',
    '.rar',
    '.7z',
    '.apk',
    '.ipa',
    '.dmg',
    '.exe',
    '.msi',
    '.json',
    '.pdf',
    '.txt',
    '.md'
  ];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(
      ApiError.badRequest(
        `Disallowed file type (${ext}). Allowed archives and packages: .zip, .tar.gz, .rar, .7z, .apk, .dmg, .exe, etc.`
      ),
      false
    );
  }
};

export const uploadPrivateSoftware = multer({
  storage: privateDiskStorage,
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB max for private software files
  },
  fileFilter: softwareFileFilter
});
