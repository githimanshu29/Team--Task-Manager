import rateLimit from "express-rate-limit";

const createLimiter = ({ windowMs, max, message }) =>
  rateLimit({
    windowMs,
    max,
    message: { success: false, message },
    standardHeaders: true,
    legacyHeaders: false,

    //custom handlwwer to log when rate limit is hit
    handler: (req, res, next, options) => {
      const message = `Rate limit hit: ${req.originalUrl}`;
      const ip = req.ip;
      const userId = req.user?._id || "unauthenticated";
      console.log(`message:${message}, ip:${ip},userId:${userId}`);

      res
        .status(429)
        .json({ success: false, message: options.message.message });
    },
  });

//  global: all routes
export const globalLimiter = createLimiter({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 1000,
  message: "Too many requests, please try again after 15 minutes",
});

// auth routes: prevent brute force
export const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many login attempts, please try again after 15 minutes",
});
