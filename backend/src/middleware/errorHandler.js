import { ApiError } from '../utils/ApiError.js';

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (err instanceof ApiError) {
    return res
      .status(err.status)
      .json({ error: err.code, message: err.message, details: err.details });
  }
  if (err?.code === 11000) {
    return res.status(409).json({
      error: 'conflict',
      message: 'A resource with that unique value already exists.',
      details: err.keyValue,
    });
  }
  if (err?.name === 'ValidationError') {
    return res.status(400).json({ error: 'bad_request', message: err.message });
  }
  console.error('[unhandled]', err);
  res.status(500).json({ error: 'server_error', message: 'Something went wrong.' });
};

export const notFoundHandler = (_req, res) =>
  res.status(404).json({ error: 'not_found', message: 'Route not found' });
