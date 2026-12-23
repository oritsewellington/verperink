import { HttpError } from '../utils/http.js';

export function notFound(_req, res) {
  res.status(404).json({ message: 'Not found' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, fields: err.fields });
  }
  if (err?.name === 'MulterError') {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Image is too large (max 6MB).' : err.message;
    return res.status(400).json({ message });
  }
  if (err?.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id' });
  }
  if (err?.code === 11000) {
    return res.status(409).json({ message: 'That already exists.' });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
}
