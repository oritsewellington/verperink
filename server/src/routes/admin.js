import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import { Booking } from '../models/Booking.js';
import { Conversation } from '../models/Chat.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { GalleryItem } from '../models/GalleryItem.js';
import { Testimonial } from '../models/Testimonial.js';

const router = Router();

router.get('/stats', requireAdmin, async (_req, res) => {
  const now = new Date();
  const in30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const [pending, upcoming, unreadChats, unreadContact, gallery, pendingReviews, next] = await Promise.all([
    Booking.countDocuments({ status: 'pending' }),
    Booking.countDocuments({ status: 'confirmed', startAt: { $gte: now, $lte: in30 } }),
    Conversation.countDocuments({ unreadForAdmin: { $gt: 0 } }),
    ContactMessage.countDocuments({ read: false }),
    GalleryItem.countDocuments(),
    Testimonial.countDocuments({ approved: false }),
    Booking.find({ active: true, startAt: { $gte: now } }).sort({ startAt: 1 }).limit(5).lean(),
  ]);

  res.json({ pending, upcoming, unreadChats, unreadContact, gallery, pendingReviews, next });
});

export default router;
