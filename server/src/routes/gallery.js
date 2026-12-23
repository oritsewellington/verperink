import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { GalleryItem } from '../models/GalleryItem.js';
import { TATTOO_STYLES } from '../constants.js';
import { requireAdmin } from '../middleware/auth.js';
import { deleteImage, saveImage } from '../services/upload.js';
import { HttpError, validate } from '../utils/http.js';

const router = Router();

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 6 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ok = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
    cb(ok ? null : new HttpError(400, 'Only JPG, PNG or WebP images are allowed.'), ok);
  },
});

const toBool = (v) => v === true || v === 'true' || v === 'on' || v === '1';

const itemSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).default(''),
  style: z.enum(TATTOO_STYLES).default('other'),
  placement: z.string().trim().max(80).default(''),
  tags: z
    .union([z.string(), z.array(z.string())])
    .default([])
    .transform((v) => (Array.isArray(v) ? v : v.split(',')).map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 8)),
  featured: z.any().transform(toBool).default(false),
  aspect: z.coerce.number().min(0.2).max(5).default(0.8),
});

router.get('/', async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(60, Math.max(1, parseInt(req.query.limit, 10) || 24));
  const filter = {};
  if (TATTOO_STYLES.includes(req.query.style)) filter.style = req.query.style;
  if (req.query.featured === 'true') filter.featured = true;

  const [items, total] = await Promise.all([
    GalleryItem.find(filter)
      .sort({ featured: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    GalleryItem.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

router.get('/styles', async (_req, res) => {
  const counts = await GalleryItem.aggregate([{ $group: { _id: '$style', count: { $sum: 1 } } }]);
  res.json({ styles: counts.map((c) => ({ style: c._id, count: c.count })) });
});

router.get('/:id', async (req, res) => {
  const item = await GalleryItem.findById(req.params.id).lean();
  if (!item) throw new HttpError(404, 'Piece not found.');
  const related = await GalleryItem.find({ style: item.style, _id: { $ne: item._id } })
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();
  res.json({ item, related });
});

router.post('/', requireAdmin, imageUpload.single('image'), async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Please choose an image.', { image: 'Image is required.' });
  const data = validate(itemSchema, req.body);
  const saved = await saveImage(req.file.buffer, req.file.mimetype, 'vesper-ink/gallery');
  const item = await GalleryItem.create({
    ...data,
    imageUrl: saved.url,
    publicId: saved.publicId,
    storage: saved.storage,
  });
  res.status(201).json({ item });
});

router.put('/:id', requireAdmin, async (req, res) => {
  const data = validate(itemSchema, req.body);
  const item = await GalleryItem.findByIdAndUpdate(req.params.id, data, { new: true });
  if (!item) throw new HttpError(404, 'Piece not found.');
  res.json({ item });
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const item = await GalleryItem.findByIdAndDelete(req.params.id);
  if (!item) throw new HttpError(404, 'Piece not found.');
  await deleteImage(item);
  res.json({ ok: true });
});

export default router;
