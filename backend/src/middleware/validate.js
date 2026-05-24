import { ApiError } from '../utils/ApiError.js';

/**
 * Zod-based validator. Use as: `validate(schema, 'body')` or just
 * `validate(schema)` (defaults to body).
 */
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    return next(ApiError.badRequest('Validation failed', result.error.flatten()));
  }
  req[source] = result.data;
  return next();
};
