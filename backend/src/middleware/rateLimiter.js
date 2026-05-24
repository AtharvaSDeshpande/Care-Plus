import rateLimit from 'express-rate-limit';
import { ApiError } from '../utils/ApiError.js';

const handler = (req, _res, next) => next(ApiError.tooMany());

/** Per-IP key fallback. When authed, partition by user id too. */
const keyByUserOrIp = (req) => (req.user ? `${req.user._id}:${req.ip}` : req.ip);

/**
 * Opt-out for test / E2E runs.
 *
 * Production and dev keep the strict limits. The bypass is enabled when:
 *   - `NODE_ENV=test`            — Jest suite (auto-set)
 *   - `RATE_LIMIT=off`           — Cypress E2E runs (opt-in)
 *
 * Both Jest and the Cypress suite hammer `/api/auth/login` from a single
 * IP and would burn through the auth budget in seconds otherwise.
 */
const BYPASS =
  process.env.NODE_ENV === 'test' ||
  process.env.RATE_LIMIT === 'off' ||
  process.env.RATE_LIMIT === 'disabled';
const passthrough = (_req, _res, next) => next();

const make = (opts) =>
  BYPASS
    ? passthrough
    : rateLimit({
        standardHeaders: true,
        legacyHeaders: false,
        handler,
        ...opts,
      });

/** Strict gate for auth endpoints — login/signup/refresh */
export const authLimiter = make({
  windowMs: 15 * 60 * 1000,
  max: 10,
  keyGenerator: (req) => req.ip,
});

/** Default API limiter — applied at the /api root */
export const apiLimiter = make({
  windowMs: 60 * 1000,
  max: 120,
  keyGenerator: keyByUserOrIp,
});

/** Tighter limit for write-heavy or sensitive endpoints */
export const writeLimiter = make({
  windowMs: 60 * 1000,
  max: 30,
  keyGenerator: keyByUserOrIp,
});
