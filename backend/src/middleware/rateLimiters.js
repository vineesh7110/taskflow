import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

const createLimiter = (options) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => env.isTest,
    message: { success: false, message: 'Too many attempts. Please try again in 15 minutes.' },
    ...options,
  });

/** Slows password guessing: counts failed logins for each address and account pair. */
export const loginLimiter = createLimiter({
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${ipKeyGenerator(req.ip)}|${String(req.body?.email ?? '').trim().toLowerCase()}`,
});

export const accountLimiter = createLimiter({ limit: 30 });
