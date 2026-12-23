import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAdmin } from '../middleware/auth.js';
import { Conversation, Message, serializeConversation, serializeMessage } from '../models/Chat.js';
import { HttpError, validate } from '../utils/http.js';

// Admin-only REST helpers for the chat inbox. Live messages travel over Socket.io.
const router = Router();
router.use(requireAdmin);

router.get('/conversations', async (_req, res) => {
  const items = await Conversation.find().sort({ lastMessageAt: -1 }).limit(200).lean();
  res.json({ items: items.map(serializeConversation) });
});

router.get('/conversations/:id/messages', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid id');
  const messages = await Message.find({ conversation: req.params.id }).sort({ createdAt: -1 }).limit(300).lean();
  res.json({ items: messages.reverse().map(serializeMessage) });
});

router.patch('/conversations/:id', async (req, res) => {
  const { status } = validate(z.object({ status: z.enum(['open', 'closed']) }), req.body);
  const convo = await Conversation.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!convo) throw new HttpError(404, 'Conversation not found.');
  res.json({ item: serializeConversation(convo) });
});

router.delete('/conversations/:id', async (req, res) => {
  await Message.deleteMany({ conversation: req.params.id });
  await Conversation.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
