import { Router } from 'express';
import mongoose from 'mongoose';
import { Service } from '../models/Service.js';
import { Settings } from '../models/Settings.js';
import { datesForMonth, slotsForDate } from '../services/availability.js';
import { HttpError } from '../utils/http.js';

const router = Router();

async function resolveDuration(serviceId) {
  if (serviceId) {
    if (!mongoose.isValidObjectId(serviceId)) throw new HttpError(400, 'Invalid service.');
    const svc = await Service.findOne({ _id: serviceId, active: true }).lean();
    if (!svc) throw new HttpError(404, 'Service not found.');
    return svc.durationMinutes;
  }
  const shortest = await Service.findOne({ active: true }).sort({ durationMinutes: 1 }).lean();
  return shortest?.durationMinutes || 60;
}

// GET /api/availability/dates?month=2027-01&serviceId=...
router.get('/dates', async (req, res) => {
  const { month, serviceId } = req.query;
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month || '')) throw new HttpError(400, 'Use month=YYYY-MM.');
  const [settings, durationMinutes] = await Promise.all([Settings.get(), resolveDuration(serviceId)]);
  const dates = await datesForMonth({ monthStr: month, durationMinutes, settings });
  res.json({ timezone: settings.timezone, month, dates });
});

// GET /api/availability/slots?date=2027-01-06&serviceId=...
router.get('/slots', async (req, res) => {
  const { date, serviceId } = req.query;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new HttpError(400, 'Use date=YYYY-MM-DD.');
  const [settings, durationMinutes] = await Promise.all([Settings.get(), resolveDuration(serviceId)]);
  const slots = await slotsForDate({ dateStr: date, durationMinutes, settings });
  res.json({ timezone: settings.timezone, date, durationMinutes, slots });
});

export default router;
