const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuid } = require('uuid');

const UPLOAD_ROOT = path.join(__dirname, '..', '..', process.env.UPLOAD_DIR || 'uploads');

const FOLDERS = {
  screenshots: 'screenshots',
  trailers: 'trailers',
  banners: 'banners',
  thumbnails: 'thumbnails',
  builds: 'builds', // actual downloadable game files
  avatars: 'avatars',
};

// Ensure upload directories exist up front.
Object.values(FOLDERS).forEach((dir) => {
  fs.mkdirSync(path.join(UPLOAD_ROOT, dir), { recursive: true });
});

const ALLOWED_MIME = {
  screenshots: ['image/png', 'image/jpeg', 'image/webp'],
  banners: ['image/png', 'image/jpeg', 'image/webp'],
  thumbnails: ['image/png', 'image/jpeg', 'image/webp'],
  avatars: ['image/png', 'image/jpeg', 'image/webp'],
  trailers: ['video/mp4', 'video/webm'],
  builds: ['application/zip', 'application/x-zip-compressed', 'application/octet-stream'],
};

function storageFor(kind) {
  return multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(UPLOAD_ROOT, FOLDERS[kind])),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${uuid()}${ext}`);
    },
  });
}

function fileFilterFor(kind) {
  return (req, file, cb) => {
    if (!ALLOWED_MIME[kind].includes(file.mimetype)) {
      return cb(new Error(`Unsupported file type for ${kind}: ${file.mimetype}`));
    }
    cb(null, true);
  };
}

function uploaderFor(kind, maxSizeMb = process.env.MAX_UPLOAD_MB || 500) {
  return multer({
    storage: storageFor(kind),
    fileFilter: fileFilterFor(kind),
    limits: { fileSize: Number(maxSizeMb) * 1024 * 1024 },
  });
}

module.exports = { uploaderFor, FOLDERS, UPLOAD_ROOT };
