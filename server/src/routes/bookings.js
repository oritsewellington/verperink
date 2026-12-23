import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Booking, makeReference } from '../models/Booking.js';
import { Service } from '../models/Service.js';
import { Settings } from '../models/Settings.js';
import { BOOKING_STATUSES, TATTOO_SIZES } from '../constants.js';
import { requireAdmin } from '../middleware/auth.js';
import { bookingLimiter } from '../middleware/limits.js';
import { slotsForDate } from '../services/availability.js';
import { dateInTz } from '../services/slots.js';
import { sendBookingReceived, sendBookingStatus, sendBookingToArtist, sendQuoteConfirmation } from '../services/email.js';
import { HttpError, escapeRegex, isValidTimezone, validate } from '../utils/http.js';

const router = Router();

const createSchema = z.object({
  serviceId: z.string().length(24, 'Choose a service.'),
  startAt: z.iso.datetime({ message: 'Choose a time.' }),
  clientTimezone: z.string().refine(isValidTimezone, 'Unknown timezone.'),
  name: z.string().trim().min(2, 'Enter your full name.').max(80),
  email: z.email('Enter a valid email.'),
  phone: z.string().trim().min(6, 'Enter a phone number.').max(30),
  country: z.string().trim().min(2, 'Enter your country.').max(60),
  city: z.string().trim().min(2, 'Enter your city.').max(60),
  placement: z.string().trim().min(2, 'Where on the body?').max(80),
  size: z.enum(TATTOO_SIZES),
  style: z.string().trim().max(40).default(''),
  description: z.string().trim().min(10, 'Tell us a little more (10+ characters).').max(2000),
  referenceImages: z.array(z.string().max(500)).max(4).default([]),
  agree: z.literal(true, { message: 'Please confirm to continue.' }),
});

// What a client may see when they look up their own booking by reference
const publicBooking = (b, settings) => ({
  reference: b.reference,
  serviceTitle: b.serviceTitle,
  startAt: b.startAt,
  endAt: b.endAt,
  clientTimezone: b.clientTimezone,
  studioTimezone: settings.timezone,
  status: b.status,
  depositStatus: b.depositStatus,
  currency: b.currency,
  depositAmount: b.depositAmount,
  quotedPrice: b.quotedPrice,
  quoteNote: b.quoteNote,
  quoteSentAt: b.quoteSentAt,
  // The pay link is only revealed after the artist has sent the written quote
  paymentLink: b.quoteSentAt ? b.paymentLink : '',
  placement: b.placement,
  size: b.size,
  name: b.client.name,
  paymentInstructions: settings.paymentInstructions,
});

router.post('/', bookingLimiter, async (req, res) => {
  const data = validate(createSchema, req.body);
  const [service, settings] = await Promise.all([
    Service.findOne({ _id: data.serviceId, active: true }),
    Settings.get(),
  ]);
  if (!service) throw new HttpError(404, 'That service is no longer available.');

  // Re-check the slot against live data: never trust the client's idea of "available".
  const startAt = new Date(data.startAt);
  const dateStr = dateInTz(startAt, settings.timezone);
  const slots = await slotsForDate({ dateStr, durationMinutes: service.durationMinutes, settings });
  if (!slots.some((s) => new Date(s.startAt).getTime() === startAt.getTime())) {
    throw new HttpError(409, 'Sorry, that time was just taken. Please choose another slot.');
  }

  const endAt = new Date(startAt.getTime() + service.durationMinutes * 60 * 1000);
  let booking;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      booking = await Booking.create({
        reference: makeReference(),
        service: service._id,
        serviceTitle: service.title,
        currency: service.currency,
        depositAmount: service.deposit,
        startAt,
        endAt,
        clientTimezone: data.clientTimezone,
        client: { name: data.name, email: data.email, phone: data.phone, country: data.country, city: data.city },
        placement: data.placement,
        size: data.size,
        style: data.style,
        description: data.description,
        referenceImages: data.referenceImages,
      });
      break;
    } catch (err) {
      if (err?.code !== 11000) throw err;
      // Duplicate key: either the reference (retry) or the slot (someone just booked it).
      if (err.keyPattern?.startAt) {
        throw new HttpError(409, 'Sorry, that time was just taken. Please choose another slot.');
      }
    }
  }
  if (!booking) throw new HttpError(500, 'Could not create the booking. Please try again.');

  // Emails run in the background; a mail outage must not fail the booking.
  sendBookingReceived(booking, settings);
  sendBookingToArtist(booking, settings);

  res.status(201).json({ booking: publicBooking(booking, settings) });
});

router.get('/lookup/:reference', async (req, res) => {
  const booking = await Booking.findOne({ reference: String(req.params.reference).toUpperCase() });
  if (!booking) throw new HttpError(404, 'We could not find a booking with that reference.');
  res.json({ booking: publicBooking(booking, await Settings.get()) });
});

/* ---------------- Admin ---------------- */

router.get('/', requireAdmin, async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const filter = {};
  if (BOOKING_STATUSES.includes(req.query.status)) filter.status = req.query.status;
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 60)), 'i');
    filter.$or = [{ 'client.name': rx }, { 'client.email': rx }, { reference: rx }];
  }
  const sort = req.query.sort === 'date' ? { startAt: 1 } : { createdAt: -1 };

  const [items, total] = await Promise.all([
    Booking.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Booking.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

const patchSchema = z.object({
  status: z.enum(BOOKING_STATUSES).optional(),
  depositStatus: z.enum(['awaiting', 'received']).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
  startAt: z.iso.datetime().optional(), // reschedule (same service length)
  notify: z.boolean().default(true),
});

router.patch('/:id', requireAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid id');
  const patch = validate(patchSchema, req.body);
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new HttpError(404, 'Booking not found.');
  const settings = await Settings.get();

  const previousStatus = booking.status;
  let rescheduled = false;

  if (patch.startAt) {
    const newStart = new Date(patch.startAt);
    if (newStart.getTime() !== booking.startAt.getTime()) {
      const duration = booking.endAt.getTime() - booking.startAt.getTime();
      const newEnd = new Date(newStart.getTime() + duration);
      const buffer = settings.bufferMinutes * 60 * 1000;
      // The artist may move a booking outside normal hours, but never on top of another one.
      const clash = await Booking.exists({
        _id: { $ne: booking._id },
        active: true,
        startAt: { $lt: new Date(newEnd.getTime() + buffer) },
        endAt: { $gt: new Date(newStart.getTime() - buffer) },
      });
      if (clash) throw new HttpError(409, 'That time overlaps another booking.');
      booking.startAt = newStart;
      booking.endAt = newEnd;
      rescheduled = true;
    }
  }
  if (patch.status) booking.status = patch.status;
  if (patch.depositStatus) booking.depositStatus = patch.depositStatus;
  if (patch.adminNotes !== undefined) booking.adminNotes = patch.adminNotes;

  try {
    await booking.save();
  } catch (err) {
    if (err?.code === 11000) throw new HttpError(409, 'Another active booking already uses that time.');
    throw err;
  }

  if (patch.notify) {
    if (rescheduled) sendBookingStatus(booking, 'rescheduled');
    else if (patch.status && patch.status !== previousStatus) sendBookingStatus(booking, patch.status);
  }
  res.json({ booking });
});

/* Quote confirmation: the client gets design, placement, size, artist, date, total price and deposit
   in writing BEFORE paying anything. */
const quoteSchema = z.object({
  quotedPrice: z.number().positive('Enter the agreed total price.'),
  depositAmount: z.number().min(0, 'Deposit cannot be negative.'),
  quoteNote: z.string().trim().max(1000).default(''),
  paymentLink: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === '' || /^https:\/\/[^\s]+$/i.test(v), 'Use a secure https:// link.')
    .default(''),
  send: z.boolean().default(true),
});

router.post('/:id/quote', requireAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid id');
  const data = validate(quoteSchema, req.body);
  if (data.depositAmount > data.quotedPrice) {
    throw new HttpError(400, 'The deposit cannot be higher than the total price.', { depositAmount: 'Too high.' });
  }
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new HttpError(404, 'Booking not found.');

  booking.quotedPrice = data.quotedPrice;
  booking.depositAmount = data.depositAmount;
  booking.quoteNote = data.quoteNote;
  booking.paymentLink = data.paymentLink;
  if (data.send) booking.quoteSentAt = new Date();
  await booking.save();

  if (data.send) sendQuoteConfirmation(booking, await Settings.get());
  res.json({ booking });
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const booking = await Booking.findByIdAndDelete(req.params.id);
  if (!booking) throw new HttpError(404, 'Booking not found.');
  res.json({ ok: true });
});

export default router;
