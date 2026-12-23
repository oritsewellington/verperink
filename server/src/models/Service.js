import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    durationMinutes: { type: Number, required: true, min: 15 },
    startingPrice: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: 'USD' },
    deposit: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Service = mongoose.model('Service', serviceSchema);
