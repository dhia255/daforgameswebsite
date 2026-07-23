const { query } = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/hash');
const {
  signAccessToken, signRefreshToken, verifyRefreshToken, hashToken, randomToken,
} = require('../utils/jwt');
const { sendMail, verificationEmail, resetPasswordEmail } = require('../utils/email');
const { logActivity } = require('../utils/activityLog');

const REFRESH_COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/api/auth',
  maxAge: 30 * 24 * 60 * 60 * 1000,
};
const ACCESS_COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 15 * 60 * 1000,
};

/** POST /api/auth/signup */
async function signup(req, res) {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email and password are required.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  const passwordHash = await hashPassword(password);
  const verifyToken = randomToken();
  const verifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const { rows } = await query(
    `INSERT INTO users (username, email, password_hash, email_verify_token, email_verify_expires)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, username, email, role, avatar_url, created_at`,
    [username, email.toLowerCase(), passwordHash, verifyToken, verifyExpires]
  );
  const user = rows[0];

  const link = `${process.env.CLIENT_URL}/verify-email?token=${verifyToken}`;
  await sendMail({ to: user.email, subject: 'Verify your DAForGames account', html: verificationEmail(user.username, link) });
  await logActivity({ actorId: user.id, action: 'user.signup', targetType: 'user', targetId: user.id });

  res.status(201).json({ message: 'Account created. Please check your email to verify your account.', user });
}

/** GET /api/auth/verify-email?token=... */
async function verifyEmail(req, res) {
  const { token } = req.query;
  const { rows } = await query(
    `SELECT id FROM users WHERE email_verify_token = $1 AND email_verify_expires > now()`,
    [token]
  );
  if (!rows[0]) return res.status(400).json({ error: 'Verification link is invalid or expired.' });

  await query(
    `UPDATE users SET email_verified = TRUE, email_verify_token = NULL, email_verify_expires = NULL WHERE id = $1`,
    [rows[0].id]
  );
  res.json({ message: 'Email verified successfully. You can now log in.' });
}

/** POST /api/auth/login */
async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });

  const { rows } = await query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
  const user = rows[0];

  // Constant-ish response whether the user exists or not, to avoid user enumeration.
  const invalidMsg = { error: 'Invalid email or password.' };
  if (!user) return res.status(401).json(invalidMsg);

  const valid = await comparePassword(password, user.password_hash);
  if (!valid) return res.status(401).json(invalidMsg);

  if (user.status === 'banned') return res.status(403).json({ error: 'This account has been banned.' });
  if (!user.email_verified) return res.status(403).json({ error: 'Please verify your email before logging in.' });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  await query('UPDATE users SET refresh_token_hash = $1 WHERE id = $2', [hashToken(refreshToken), user.id]);

  res.cookie('accessToken', accessToken, ACCESS_COOKIE_OPTS);
  res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTS);
  await logActivity({ actorId: user.id, action: 'user.login', targetType: 'user', targetId: user.id });

  res.json({
    accessToken,
    user: {
      id: user.id, username: user.username, email: user.email,
      role: user.role, avatarUrl: user.avatar_url, preferredLanguage: user.preferred_language,
    },
  });
}

/** POST /api/auth/refresh */
async function refresh(req, res) {
  const token = req.cookies?.refreshToken;
  if (!token) return res.status(401).json({ error: 'No refresh token provided.' });

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch (_) {
    return res.status(401).json({ error: 'Refresh token invalid or expired.' });
  }

  const { rows } = await query('SELECT * FROM users WHERE id = $1', [payload.sub]);
  const user = rows[0];
  if (!user || user.refresh_token_hash !== hashToken(token)) {
    return res.status(401).json({ error: 'Refresh token has been revoked.' });
  }

  const accessToken = signAccessToken(user);
  res.cookie('accessToken', accessToken, ACCESS_COOKIE_OPTS);
  res.json({ accessToken });
}

/** POST /api/auth/logout */
async function logout(req, res) {
  if (req.user) {
    await query('UPDATE users SET refresh_token_hash = NULL WHERE id = $1', [req.user.id]);
  }
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken', { path: '/api/auth' });
  res.json({ message: 'Logged out.' });
}

/** POST /api/auth/forgot-password */
async function forgotPassword(req, res) {
  const { email } = req.body;
  const { rows } = await query('SELECT id, username, email FROM users WHERE email = $1', [(email || '').toLowerCase()]);
  // Always respond the same way, whether or not the account exists, to prevent user enumeration.
  const genericMsg = { message: 'If an account exists for that email, a reset link has been sent.' };
  if (!rows[0]) return res.json(genericMsg);

  const user = rows[0];
  const resetToken = randomToken();
  const expires = new Date(Date.now() + 60 * 60 * 1000);
  await query('UPDATE users SET reset_token = $1, reset_token_expires = $2 WHERE id = $3', [resetToken, expires, user.id]);

  const link = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
  await sendMail({ to: user.email, subject: 'Reset your DAForGames password', html: resetPasswordEmail(user.username, link) });
  res.json(genericMsg);
}

/** POST /api/auth/reset-password */
async function resetPassword(req, res) {
  const { token, password } = req.body;
  if (!token || !password || password.length < 8) {
    return res.status(400).json({ error: 'A valid token and an 8+ character password are required.' });
  }
  const { rows } = await query(
    'SELECT id FROM users WHERE reset_token = $1 AND reset_token_expires > now()', [token]
  );
  if (!rows[0]) return res.status(400).json({ error: 'Reset link is invalid or expired.' });

  const passwordHash = await hashPassword(password);
  await query(
    `UPDATE users SET password_hash = $1, reset_token = NULL, reset_token_expires = NULL, refresh_token_hash = NULL
     WHERE id = $2`,
    [passwordHash, rows[0].id]
  );
  res.json({ message: 'Password updated. You can now log in with your new password.' });
}

/** GET /api/auth/me */
async function me(req, res) {
  const { rows } = await query(
    `SELECT id, username, email, avatar_url, role, preferred_language, created_at
     FROM users WHERE id = $1`, [req.user.id]
  );
  res.json({ user: rows[0] });
}

module.exports = { signup, verifyEmail, login, refresh, logout, forgotPassword, resetPassword, me };
