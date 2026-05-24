/**
 * Wrap async route handlers so thrown errors flow to the central error
 * middleware without ever-present try/catch noise.
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
