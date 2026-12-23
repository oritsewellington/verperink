import mongoose from 'mongoose';

const daySchema = new mongoose.Schema(
  {
    day: { type: Number, min: 0, max: 6, required: true }, // 0 = Sunday
    enabled: { type: Boolean, default: false },
    start: { type: String, default: '10:00' }, // HH:mm in the studio timezone
    end: { type: String, default: '18:00' },
  },
  { _id: false },
);

export const defaultWeekly = () => [
  { day: 0, enabled: false, start: '10:00', end: '18:00' },
  { day: 1, enabled: false, start: '10:00', end: '18:00' },
  { day: 2, enabled: true, start: '10:00', end: '18:00' },
  { day: 3, enabled: true, start: '10:00', end: '18:00' },
  { day: 4, enabled: true, start: '10:00', end: '18:00' },
  { day: 5, enabled: true, start: '10:00', end: '18:00' },
  { day: 6, enabled: true, start: '11:00', end: '16:00' },
];

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    timezone: { type: String, default: 'America/New_York' },
    weekly: { type: [daySchema], default: defaultWeekly },
    stepMinutes: { type: Number, default: 60, min: 15, max: 240 },
    bufferMinutes: { type: Number, default: 30, min: 0, max: 240 },
    minNoticeHours: { type: Number, default: 48, min: 0 },
    maxAdvanceDays: { type: Number, default: 120, min: 1 },
    maxPerDay: { type: Number, default: 2, min: 1 },
    paymentInstructions: {
      type: String,
      default:
        'We do not take payments on this website. Once you have received your quote confirmation by email, the artist will send you a payment request in the live chat on this website (or a secure payment link by email) showing the amount and exactly how to pay. We will never ask you to pay with gift cards or cryptocurrency. Your slot is confirmed once the deposit is received.',
    },
    contact: {
      artistName: { type: String, default: 'Jason Snowman' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      whatsapp: { type: String, default: '' },
      address: { type: String, default: '' },
      city: { type: String, default: '' },
    },
  },
  { timestamps: true },
);

settingsSchema.statics.get = async function get() {
  let doc = await this.findOne({ key: 'main' });
  if (!doc) doc = await this.create({ key: 'main' });
  return doc;
};

export const Settings = mongoose.model('Settings', settingsSchema);
