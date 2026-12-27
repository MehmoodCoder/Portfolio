import { rateLimit } from "express-rate-limit";

const envelopeHandler = (message) => (_req, res) => {
  res.status(429).json({
    success: false,
    data: null,
    meta: null,
    error: {
      message,
      statusCode: 429,
    },
  });
};

export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: envelopeHandler("Too many requests. Please try again later."),
});

export const contactRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: envelopeHandler("Too many contact submissions. Please try again in 15 minutes."),
});

export default {
  globalRateLimiter,
  contactRateLimiter,
};
