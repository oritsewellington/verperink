import mongoose from 'mongoose';
import { TATTOO_STYLES } from '../constants.js';

const gallerySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 1000 },
    imageUrl: { type: String, required: true },
    publicId: { type: String, default: '' }, // Cloudinary id or local filename
    storage: { type: String, enum: ['cloudinary', 'local', 'external'], default: 'external' },
    style: { type: String, enum: TATTOO_STYLES, default: 'other' },
    tags: { type: [String], default: [] },
    placement: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    aspect: { type: Number, default: 0.8 }, // width / height, helps the masonry avoid layout jumps
  },
  { timestamps: true },
);

gallerySchema.index({ style: 1, createdAt: -1 });
gallerySchema.index({ featured: 1, createdAt: -1 });

export const GalleryItem = mongoose.model('GalleryItem', gallerySchema);
