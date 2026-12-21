/** An error that is safe to show to the client. */
export class AppError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.errors = errors;
  }
}

export const badRequest = (message, errors) => new AppError(400, message, errors);
export const unauthorized = (message = 'Please sign in.') => new AppError(401, message);
export const notFound = (what) => new AppError(404, `${what} not found.`);
export const conflict = (message, errors) => new AppError(409, message, errors);
