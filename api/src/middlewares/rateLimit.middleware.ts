import rateLimit from 'express-rate-limit';
import { env } from '../config/env';

export const generalRateLimit = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  message: { success: false, message: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

export const aiRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: env.AI_RATE_LIMIT_MAX,
  message: { success: false, message: 'AI rate limit exceeded, please wait' },
  standardHeaders: true,
  legacyHeaders: false,
});
