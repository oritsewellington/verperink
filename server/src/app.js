import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/error.js';
import { apiLimiter } from './middleware/limits.js';
import { UPLOAD_DIR } from './services/upload.js';
import authRoutes from './routes/auth.js';
import serviceRoutes from './routes/services.js';
import galleryRoutes from './routes/gallery.js';
import settingsRoutes from './routes/settings.js';
import availabilityRoutes from './routes/availability.js';
import bookingRoutes from './routes/bookings.js';
import testimonialRoutes from './routes/testimonials.js';
import contactRoutes from './routes/contact.js';
import uploadRoutes from './routes/uploads.js';
import chatRoutes from './routes/chat.js';
import adminRoutes from './routes/admin.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1); // Render / Railway / Vercel sit behind a proxy

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.clientUrls, credentials: true }));
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  if (!env.isProd) app.use(morgan('dev'));

  app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d', index: false }));
  app.get('/health', (_req, res) => res.json({ ok: true }));

  app.use('/api', apiLimiter);
  app.use('/api/auth', authRoutes);
  app.use('/api/services', serviceRoutes);
  app.use('/api/gallery', galleryRoutes);
  app.use('/api/settings', settingsRoutes);
  app.use('/api/availability', availabilityRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/testimonials', testimonialRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/uploads', uploadRoutes);
  app.use('/api/chat', chatRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
