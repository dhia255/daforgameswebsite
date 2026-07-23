const helmet = require('helmet');
const cors = require('cors');
const hpp = require('hpp');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');

/** Standard security headers (CSP, no-sniff, frameguard, HSTS, etc.). */
const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      mediaSrc: ["'self'", 'https:'],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'", process.env.CLIENT_URL || 'http://localhost:3000'],
    },
  },
  crossOriginResourcePolicy: { policy: 'cross-origin' },
});

const corsMiddleware = cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
});

/** Global rate limit - relaxed for reads, tightened per-route for auth endpoints below. */
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});

/** Strict limiter for login/signup/password-reset to blunt brute-force / credential stuffing. */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Double-submit-cookie CSRF protection. The server issues a random token in
 * a readable cookie; the client must echo it back in the X-CSRF-Token header
 * on any state-changing request. A cross-site attacker can trigger the
 * request but cannot read the cookie to copy its value into the header.
 */
function issueCsrfToken(req, res, next) {
  if (!req.cookies?.csrfToken) {
    const token = crypto.randomBytes(24).toString('hex');
    res.cookie('csrfToken', token, {
      httpOnly: false,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
    });
  }
  next();
}

function verifyCsrfToken(req, res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) return next();

  const cookieToken = req.cookies?.csrfToken;
  const headerToken = req.headers['x-csrf-token'];
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return res.status(403).json({ error: 'Invalid or missing CSRF token.' });
  }
  next();
}

module.exports = {
  helmetMiddleware,
  corsMiddleware,
  hppMiddleware: hpp(),
  generalLimiter,
  authLimiter,
  issueCsrfToken,
  verifyCsrfToken,
};
