import rateLimit, { ipKeyGenerator } from "express-rate-limit";

const userOrIpKey = (req) => {
  if (req.user?.id) return `user:${req.user.id}`;
  return ipKeyGenerator(req.ip);
};

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    message: "Too many login attempts from this IP, please try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    message: "Too many attempts. Please try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const callStartLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  keyGenerator: userOrIpKey,
  message: {
    message: "Too many voice call requests. Please wait a few minutes before starting another call.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const ragLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 30,
  keyGenerator: userOrIpKey,
  message: {
    message: "Too many chart lookups. Please slow down slightly.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const chatMessageLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  keyGenerator: userOrIpKey,
  message: {
    message: "Sending messages too fast. Please wait a moment.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});
