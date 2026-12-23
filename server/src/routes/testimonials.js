import { Router } from 'express';
import { z } from 'zod';
import { Testimonial } from '../models/Testimonial.js';
import { requireAdmin } from '../middleware/auth.js';
import { reviewLimiter } from '../middleware/limits.js';
import { HttpError, validate } from '../utils/http.js';

const router = Router();

const submitSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(80),
  location: z.string().trim().max(80).default(''),
  text: z.string().trim().min(20, 'Please write at least a sentence or two.').max(1200),
  rating: z.number().int().min(1).max(5).default(5),
});

router.get('/', async (_req, res) => {
  const items = await Testimonial.find({ approved: true }).sort({ createdAt: -1 }).limit(24).lean();
  res.json({ items });
});

// Anyone can leave a review; it stays hidden until the artist approves it.
router.post('/', reviewLimiter, async (req, res) => {
  const data = validate(submitSchema, req.body);
  await Testimonial.create({ ...data, approved: false, source: 'public' });
  res.status(201).json({ ok: true });
});

router.get('/all', requireAdmin, async (_req, res) => {
  res.json({ items: await Testimonial.find().sort({ createdAt: -1 }).lean() });
});

router.post('/admin', requireAdmin, async (req, res) => {
  const data = validate(submitSchema.extend({ text: z.string().trim().min(5).max(1200) }), req.body);
  res.status(201).json({ item: await Testimonial.create({ ...data, approved: true, source: 'admin' }) });
});

router.patch('/:id', requireAdmin, async (req, res) => {
  const { approved } = validate(z.object({ approved: z.boolean() }), req.body);
  const item = await Testimonial.findByIdAndUpdate(req.params.id, { approved }, { new: true });
  if (!item) throw new HttpError(404, 'Not found.');
  res.json({ item });
});

router.delete('/:id', requireAdmin, async (req, res) => {
  await Testimonial.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
