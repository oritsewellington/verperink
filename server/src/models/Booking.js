import mongoose from 'mongoose';
import crypto from 'node:crypto';
import { ACTIVE_BOOKING_STATUSES, BOOKING_STATUSES, TATTOO_SIZES } from '../constants.js';

const bookingSchema = new mongoose.Schema(
  {
    reference: { type: String, unique: true, index: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    serviceTitle: { type: String, required: true },
    startAt: { type: Date, required: true, index: true },
    endAt: { type: Date, required: true },
    clientTimezone: { type: String, default: 'UTC' },
    client: {
      name: { type: String, required: true },
      email: { type: String, required: true, lowercase: true },
      phone: { type: String, required: true },
      country: { type: String, default: '' },
      city: { type: String, default: '' },
    },
    placement: { type: String, default: '' },
    size: { type: String, enum: TATTOO_SIZES, default: 'medium' },
    style: { type: String, default: '' },
    description: { type: String, default: '' },
    referenceImages: { type: [String], default: [] },
    status: { type: String, enum: BOOKING_STATUSES, default: 'pending', index: true },
    depositStatus: { type: String, enum: ['awaiting', 'received'], default: 'awaiting' },
    currency: { type: String, default: 'USD' },
    // Default deposit comes from the service; the artist can change it when sending the quote.
    depositAmount: { type: Number, default: 0, min: 0 },
    // The "quote confirmation": agreed price + deposit, emailed to the client BEFORE any payment.
    quotedPrice: { type: Number, default: null, min: 0 },
    quoteNote: { type: String, default: '' },
    quoteSentAt: { type: Date, default: null },
    // Secure payment link (Stripe / Square / PayPal) created by the artist for this exact deposit.
    paymentLink: { type: String, default: '' },
    adminNotes: { type: String, default: '' },
    // Mirrors "status is pending or confirmed". Powers the double-booking guard below.
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

// Two active bookings can never start at the exact same instant (server-side race guard)
bookingSchema.index({ startAt: 1 }, { unique: true, partialFilterExpression: { active: true } });

bookingSchema.pre('validate', function setActive() {
  this.active = ACTIVE_BOOKING_STATUSES.includes(this.status);
});

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I
export function makeReference() {
  let out = 'VI-';
  for (let i = 0; i < 6; i += 1) out += ALPHABET[crypto.randomInt(ALPHABET.length)];
  return out;
}

export const Booking = mongoose.model('Booking', bookingSchema);
