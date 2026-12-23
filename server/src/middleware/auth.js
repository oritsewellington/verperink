import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/http.js';

export const COOKIE_NAME = 'token';

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    // Client and API usually live on different domains in production
    sameSite: env.isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

export function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.jwtSecret, { expiresIn: '7d' });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, env.jwtSecret);
  } catch {
    return null;
  }
}

export function tokenFromRequest(req) {
  const bearer = (req.headers.authorization || '').replace(/^Bearer /i, '');
  return req.cookies?.[COOKIE_NAME] || bearer || null;
}

export async function requireAdmin(req, _res, next) {
  const token = tokenFromRequest(req);
  const payload = token && verifyToken(token);
  if (!payload) throw new HttpError(401, 'Please sign in.');
  const user = await User.findById(payload.sub);
  if (!user) throw new HttpError(401, 'Please sign in.');
  req.user = user;
  next();
}
