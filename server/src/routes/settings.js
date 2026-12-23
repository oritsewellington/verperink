import { Router } from 'express';
import { z } from 'zod';
import { Settings } from '../models/Settings.js';
import { BlockedDate } from '../models/BlockedDate.js';
import { requireAdmin } from '../middleware/auth.js';
import { HttpError, isValidTimezone, validate } from '../utils/http.js';
import { toMinutes } from '../services/slots.js';

const router = Router();

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:MM');
const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');

const settingsSchema = z
  .object({
    timezone: z.string().refine(isValidTimezone, 'Unknown timezone.'),
    weekly: z
      .array(z.object({ day: z.number().int().min(0).max(6), enabled: z.boolean(), start: hhmm, end: hhmm }))
      .length(7),
    stepMinutes: z.number().int().min(15).max(240),
    bufferMinutes: z.number().int().min(0).max(240),
    minNoticeHours: z.number().int().min(0).max(24 * 60),
    maxAdvanceDays: z.number().int().min(1).max(730),
    maxPerDay: z.number().int().min(1).max(10),
    paymentInstructions: z.string().trim().max(1500),
    contact: z.object({
      artistName: z.string().trim().max(80).default(''),
      email: z.string().trim().max(120).default(''),
      phone: z.string().trim().max(40).default(''),
      whatsapp: z.string().trim().max(40).default(''),
      address: z.string().trim().max(200).default(''),
      city: z.string().trim().max(80).default(''),
    }),
  })
  .superRefine((val, ctx) => {
    val.weekly.forEach((d, i) => {
      if (d.enabled && toMinutes(d.end) <= toMinutes(d.start)) {
        ctx.addIssue({ code: 'custom', path: ['weekly', i, 'end'], message: 'Closing time must be after opening.' });
      }
    });
  });

const publicSettings = (s) => ({
  timezone: s.timezone,
  weekly: s.weekly,
  minNoticeHours: s.minNoticeHours,
  maxAdvanceDays: s.maxAdvanceDays,
  paymentInstructions: s.paymentInstructions,
  contact: s.contact,
});

router.get('/public', async (_req, res) => {
  res.json({ settings: publicSettings(await Settings.get()) });
});

router.get('/', requireAdmin, async (_req, res) => {
  res.json({ settings: await Settings.get() });
});

router.put('/', requireAdmin, async (req, res) => {
  const data = validate(settingsSchema, req.body);
  const settings = await Settings.get();
  Object.assign(settings, data);
  await settings.save();
  res.json({ settings });
});

/* ---------- Days off / holidays ---------- */
const blockedSchema = z
  .object({ start: dateStr, end: dateStr, reason: z.string().trim().max(200).default('') })
  .refine((v) => v.end >= v.start, { message: 'End date must be on or after the start date.', path: ['end'] });

router.get('/blocked', requireAdmin, async (_req, res) => {
  res.json({ items: await BlockedDate.find().sort({ start: 1 }).lean() });
});

router.post('/blocked', requireAdmin, async (req, res) => {
  const data = validate(blockedSchema, req.body);
  res.status(201).json({ item: await BlockedDate.create(data) });
});

router.delete('/blocked/:id', requireAdmin, async (req, res) => {
  const item = await BlockedDate.findByIdAndDelete(req.params.id);
  if (!item) throw new HttpError(404, 'Not found.');
  res.json({ ok: true });
});

export default router;
