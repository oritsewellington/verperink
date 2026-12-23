import { rateLimit } from 'express-rate-limit';

const make = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message },
  });

const MIN = 60 * 1000;
const HOUR = 60 * MIN;

export const apiLimiter = make(15 * MIN, 600, 'Too many requests. Please slow down.');
export const loginLimiter = make(15 * MIN, 10, 'Too many sign-in attempts. Try again in a few minutes.');
export const bookingLimiter = make(HOUR, 10, 'Too many booking attempts. Please try again later.');
export const contactLimiter = make(HOUR, 6, 'Too many messages. Please try again later.');
export const uploadLimiter = make(HOUR, 30, 'Too many uploads. Please try again later.');
export const reviewLimiter = make(HOUR, 4, 'Too many submissions. Please try again later.');
