import { Router } from 'express';
import { z } from 'zod';
import { ContactMessage } from '../models/ContactMessage.js';
import { requireAdmin } from '../middleware/auth.js';
import { contactLimiter } from '../middleware/limits.js';
import { sendContactToArtist } from '../services/email.js';
import { validate } from '../utils/http.js';

const router = Router();

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(80),
  email: z.email('Enter a valid email.'),
  subject: z.string().trim().max(120).default(''),
  message: z.string().trim().min(10, 'Tell us a little more (10+ characters).').max(3000),
  website: z.string().max(0).optional(), // honeypot: real people leave this empty
});

router.post('/', contactLimiter, async (req, res) => {
  const { website: _hp, ...data } = validate(schema, req.body);
  const saved = await ContactMessage.create(data);
  sendContactToArtist(saved);
  res.status(201).json({ ok: true });
});

router.get('/', requireAdmin, async (_req, res) => {
  res.json({ items: await ContactMessage.find().sort({ createdAt: -1 }).limit(100).lean() });
});

router.patch('/:id', requireAdmin, async (req, res) => {
  const { read } = validate(z.object({ read: z.boolean() }), req.body);
  const item = await ContactMessage.findByIdAndUpdate(req.params.id, { read }, { new: true });
  res.json({ item });
});

router.delete('/:id', requireAdmin, async (req, res) => {
  await ContactMessage.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
