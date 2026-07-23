const { verifyAccessToken } = require('../utils/jwt');
const { query } = require('../config/db');

/** Requires a valid access token. Attaches req.user = { id, role, username }. */
async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : req.cookies?.accessToken;
    if (!token) return res.status(401).json({ error: 'Authentication required.' });

    const payload = verifyAccessToken(token);

    const { rows } = await query('SELECT id, username, role, status FROM users WHERE id = $1', [payload.sub]);
    const user = rows[0];
    if (!user) return res.status(401).json({ error: 'Account no longer exists.' });
    if (user.status === 'banned') return res.status(403).json({ error: 'This account has been banned.' });

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session.' });
  }
}

/** Optional auth - attaches req.user if a valid token is present, else continues anonymously. */
async function optionalAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : req.cookies?.accessToken;
  if (!token) return next();
  try {
    const payload = verifyAccessToken(token);
    const { rows } = await query('SELECT id, username, role, status FROM users WHERE id = $1', [payload.sub]);
    if (rows[0]) req.user = rows[0];
  } catch (_) {
    /* ignore invalid token for optional auth */
  }
  next();
}

/** Role guard factory, e.g. requireRole('admin') or requireRole('admin', 'moderator'). */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required.' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission to perform this action.' });
    }
    next();
  };
}

module.exports = { requireAuth, optionalAuth, requireRole };
