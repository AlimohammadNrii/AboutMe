import path from 'node:path';

/** Directory where admin-uploaded images are stored (a mounted volume in Docker). */
export function uploadDir(): string {
  return process.env.UPLOAD_DIR || path.join(process.cwd(), '.uploads');
}

export const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
};

export const IMAGE_EXTENSIONS: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
};

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
