import { AppError } from '../lib/errors.js';

export function routeNotFound(req, res) {
  res.status(404).json({ message: 'This address does not exist.' });
}

// Express recognises an error handler by its four arguments.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ message: err.message, ...(err.errors && { errors: err.errors }) });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'The request is not valid JSON.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'The request is too large.' });
  }

  console.error(`[error] ${req.method} ${req.path}`, err);
  res.status(500).json({ message: 'Something went wrong on our side. Please try again.' });
}
