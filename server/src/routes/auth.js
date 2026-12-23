import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { User } from "../models/User.js";
import {
  COOKIE_NAME,
  cookieOptions,
  requireAdmin,
  signToken,
} from "../middleware/auth.js";
import { loginLimiter } from "../middleware/limits.js";
import { HttpError, validate } from "../utils/http.js";

const router = Router();

const loginSchema = z.object({
  email: z.email("Enter a valid email."),
  password: z.string().min(1, "Enter your password."),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(10, "Use at least 10 characters.").max(100),
});

const publicUser = (u) => ({ id: String(u._id), email: u.email, name: u.name });

router.post("/login", loginLimiter, async (req, res) => {
  const { email, password } = validate(loginSchema, req.body);
  const user = await User.findOne({ email: email.toLowerCase() });
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw new HttpError(401, "Incorrect email or password.");
  const token = signToken(user._id);
  res.cookie(COOKIE_NAME, token, cookieOptions());
  // Also returned so the dashboard keeps working when a browser blocks cross-site cookies (Safari, Brave...)
  res.json({ user: publicUser(user), token });
});

router.post("/logout", (_req, res) => {
  const { maxAge: _ignored, ...opts } = cookieOptions();
  res.clearCookie(COOKIE_NAME, opts);
  res.json({ ok: true });
});

router.get("/me", requireAdmin, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

router.post("/change-password", requireAdmin, async (req, res) => {
  const { currentPassword, newPassword } = validate(passwordSchema, req.body);
  const ok = await bcrypt.compare(currentPassword, req.user.passwordHash);
  if (!ok)
    throw new HttpError(400, "Your current password is incorrect.", {
      currentPassword: "Incorrect password.",
    });
  req.user.passwordHash = await bcrypt.hash(newPassword, 12);
  await req.user.save();
  res.json({ ok: true });
});

export default router;
