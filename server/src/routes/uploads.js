import { Router } from 'express';
import { uploadLimiter } from '../middleware/limits.js';
import { saveImage } from '../services/upload.js';
import { HttpError } from '../utils/http.js';
import { imageUpload } from './gallery.js';

const router = Router();

// Public: clients attach reference images while booking.
router.post('/reference', uploadLimiter, imageUpload.single('image'), async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Please choose an image.');
  const saved = await saveImage(req.file.buffer, req.file.mimetype, 'vesper-ink/references');
  res.status(201).json({ url: saved.url });
});

export default router;
