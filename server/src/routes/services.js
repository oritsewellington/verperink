import { Router } from 'express';
import { z } from 'zod';
import { Service } from '../models/Service.js';
import { Booking } from '../models/Booking.js';
import { requireAdmin } from '../middleware/auth.js';
import { HttpError, validate } from '../utils/http.js';

const router = Router();

const serviceSchema = z.object({
  title: z.string().trim().min(2).max(80),
  description: z.string().trim().max(600).default(''),
  durationMinutes: z.number().int().min(15).max(720),
  startingPrice: z.number().min(0).default(0),
  currency: z.string().trim().length(3).toUpperCase().default('USD'),
  deposit: z.number().min(0).default(0),
  active: z.boolean().default(true),
  order: z.number().int().default(0),
});

router.get('/', async (_req, res) => {
  const items = await Service.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean();
  res.json({ items });
});

router.get('/all', requireAdmin, async (_req, res) => {
  res.json({ items: await Service.find().sort({ order: 1, createdAt: 1 }).lean() });
});

router.post('/', requireAdmin, async (req, res) => {
  const data = validate(serviceSchema, req.body);
  res.status(201).json({ item: await Service.create(data) });
});

router.put('/:id', requireAdmin, async (req, res) => {
  const data = validate(serviceSchema, req.body);
  const item = await Service.findByIdAndUpdate(req.params.id, data, { new: true });
  if (!item) throw new HttpError(404, 'Service not found.');
  res.json({ item });
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const used = await Booking.exists({ service: req.params.id });
  if (used) {
    throw new HttpError(409, 'This service has bookings. Switch it to inactive instead of deleting it.');
  }
  await Service.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
