const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
require('dotenv').config();

const {
  helmetMiddleware, corsMiddleware, hppMiddleware,
  generalLimiter, issueCsrfToken, verifyCsrfToken,
} = require('./middleware/security');
const { sanitizeRequest } = require('./middleware/sanitize');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { query } = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const gameRoutes = require('./routes/gameRoutes');
const userRoutes = require('./routes/userRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const preorderRoutes = require('./routes/preorderRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

app.set('trust proxy', 1); // needed for correct req.ip behind a reverse proxy

app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(hppMiddleware);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(process.env.COOKIE_SECRET));
app.use(sanitizeRequest);
app.use(issueCsrfToken);
app.use(verifyCsrfToken);
app.use(generalLimiter);

// Lightweight page-view logging for the admin analytics dashboard.
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api')) {
    query('INSERT INTO site_visits (path) VALUES ($1)', [req.path]).catch(() => {});
  }
  next();
});

// Serve uploaded media (screenshots, trailers, avatars, banners, build files)
app.use('/uploads', express.static(path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads')));

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.use('/api/auth', authRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/games/:gameId/reviews', reviewRoutes);
app.use('/api/reviews', reviewRoutes.standalone);
app.use('/api/users', userRoutes);
app.use('/api', categoryRoutes); // /api/categories, /api/tags
app.use('/api/preorders', preorderRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
