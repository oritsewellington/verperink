import { v2 as cloudinary } from 'cloudinary';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';

export const UPLOAD_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');

const { cloudName, apiKey, apiSecret } = env.cloudinary;
export const cloudinaryEnabled = Boolean(cloudName && apiKey && apiSecret);

if (cloudinaryEnabled) {
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
}

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

/**
 * Stores an image and returns { url, publicId, storage }.
 * Cloudinary when configured, otherwise the local /uploads folder (fine for development).
 */
export async function saveImage(buffer, mimetype, folder = 'vesper-ink') {
  if (cloudinaryEnabled) {
    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder,
            resource_type: 'image',
            transformation: [{ width: 2000, height: 2000, crop: 'limit' }, { quality: 'auto', fetch_format: 'auto' }],
          },
          (err, result) =>
            err ? reject(err) : resolve({ url: result.secure_url, publicId: result.public_id, storage: 'cloudinary' }),
        )
        .end(buffer);
    });
  }
  const filename = `${crypto.randomUUID()}${EXT[mimetype] || '.jpg'}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, filename), buffer);
  return { url: `/uploads/${filename}`, publicId: filename, storage: 'local' };
}

export async function deleteImage({ publicId, storage }) {
  if (!publicId) return;
  try {
    if (storage === 'cloudinary' && cloudinaryEnabled) await cloudinary.uploader.destroy(publicId);
    if (storage === 'local') await fs.unlink(path.join(UPLOAD_DIR, path.basename(publicId)));
  } catch (err) {
    console.warn('Could not delete image', publicId, err.message);
  }
}
