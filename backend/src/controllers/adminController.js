const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const { query } = require('../config/db');
const { logActivity } = require('../utils/activityLog');

/** GET /api/admin/stats */
async function getStats(req, res) {
  const [users, games, downloads, visits, revenue] = await Promise.all([
    query(`SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE created_at > now() - interval '30 days') AS new_30d FROM users`),
    query(`SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE status = 'published') AS published FROM games`),
    query(`SELECT COUNT(*) AS total FROM download_history`),
    query(`SELECT COUNT(*) AS total FROM site_visits WHERE visited_at > now() - interval '30 days'`),
    query(`SELECT COALESCE(SUM(price_cents), 0) AS cents FROM download_history dh JOIN games g ON g.id = dh.game_id`),
  ]);

  // Daily download trend for the last 14 days, used to power the admin chart.
  const trend = await query(
    `SELECT date_trunc('day', downloaded_at) AS day, COUNT(*) AS count
     FROM download_history
     WHERE downloaded_at > now() - interval '14 days'
     GROUP BY day ORDER BY day`
  );

  res.json({
    users: { total: parseInt(users.rows[0].total, 10), new30d: parseInt(users.rows[0].new_30d, 10) },
    games: { total: parseInt(games.rows[0].total, 10), published: parseInt(games.rows[0].published, 10) },
    downloads: { total: parseInt(downloads.rows[0].total, 10) },
    visits: { last30d: parseInt(visits.rows[0].total, 10) },
    revenueCents: parseInt(revenue.rows[0].cents, 10),
    downloadTrend: trend.rows.map((r) => ({ day: r.day, count: parseInt(r.count, 10) })),
  });
}

/** GET /api/admin/users */
async function listUsers(req, res) {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  const offset = (page - 1) * limit;
  const search = req.query.search ? `%${req.query.search}%` : null;

  const { rows } = await query(
    `SELECT id, username, email, role, status, email_verified, created_at
     FROM users
     WHERE ($1::text IS NULL OR username ILIKE $1 OR email ILIKE $1)
     ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
    [search, limit, offset]
  );
  const { rows: countRows } = await query(
    `SELECT COUNT(*) FROM users WHERE ($1::text IS NULL OR username ILIKE $1 OR email ILIKE $1)`, [search]
  );
  res.json({ users: rows, pagination: { page, limit, total: parseInt(countRows[0].count, 10) } });
}

/** PATCH /api/admin/users/:id/status - ban / unban */
async function setUserStatus(req, res) {
  const { status } = req.body;
  if (!['active', 'banned'].includes(status)) return res.status(400).json({ error: 'Invalid status.' });
  const { rows } = await query('UPDATE users SET status = $1 WHERE id = $2 RETURNING id, username, status', [status, req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'User not found.' });
  await logActivity({ actorId: req.user.id, action: `user.${status === 'banned' ? 'ban' : 'unban'}`, targetType: 'user', targetId: req.params.id });
  res.json({ user: rows[0] });
}

/** PATCH /api/admin/users/:id/role */
async function setUserRole(req, res) {
  const { role } = req.body;
  if (!['user', 'moderator', 'admin'].includes(role)) return res.status(400).json({ error: 'Invalid role.' });
  const { rows } = await query('UPDATE users SET role = $1 WHERE id = $2 RETURNING id, username, role', [role, req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'User not found.' });
  await logActivity({ actorId: req.user.id, action: 'user.role_change', targetType: 'user', targetId: req.params.id, metadata: { role } });
  res.json({ user: rows[0] });
}

/** DELETE /api/admin/users/:id */
async function deleteUser(req, res) {
  const { rows } = await query('DELETE FROM users WHERE id = $1 RETURNING id, username', [req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'User not found.' });
  await logActivity({ actorId: req.user.id, action: 'user.delete', targetType: 'user', targetId: req.params.id });
  res.json({ message: 'User deleted.' });
}

/** GET /api/admin/reviews - moderation queue (all statuses + report counts) */
async function listReviewsForModeration(req, res) {
  const { rows } = await query(
    `SELECT r.id, r.rating, r.comment, r.status, r.created_at,
            u.username, g.title AS game_title,
            COUNT(rr.id) AS report_count
     FROM reviews r
     JOIN users u ON u.id = r.user_id
     JOIN games g ON g.id = r.game_id
     LEFT JOIN review_reports rr ON rr.review_id = r.id AND rr.status = 'open'
     GROUP BY r.id, u.username, g.title
     ORDER BY report_count DESC, r.created_at DESC
     LIMIT 100`
  );
  res.json({ reviews: rows });
}

/** PATCH /api/admin/reviews/:id/status */
async function setReviewStatus(req, res) {
  const { status } = req.body;
  if (!['visible', 'hidden'].includes(status)) return res.status(400).json({ error: 'Invalid status.' });
  const { rows } = await query('UPDATE reviews SET status = $1 WHERE id = $2 RETURNING *', [status, req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Review not found.' });
  await logActivity({ actorId: req.user.id, action: `review.${status}`, targetType: 'review', targetId: req.params.id });
  res.json({ review: rows[0] });
}

/** Announcements CRUD **/
async function listAnnouncements(req, res) {
  const { rows } = await query('SELECT * FROM announcements ORDER BY created_at DESC');
  res.json({ announcements: rows });
}
async function createAnnouncement(req, res) {
  const { title, body, imageUrl } = req.body;
  if (!title || !body) return res.status(400).json({ error: 'Title and body are required.' });
  const { rows } = await query(
    'INSERT INTO announcements (title, body, image_url, created_by) VALUES ($1, $2, $3, $4) RETURNING *',
    [title, body, imageUrl || null, req.user.id]
  );
  res.status(201).json({ announcement: rows[0] });
}
async function deleteAnnouncement(req, res) {
  await query('DELETE FROM announcements WHERE id = $1', [req.params.id]);
  res.json({ message: 'Announcement deleted.' });
}

/** Site settings (key/value JSONB store - logo, favicon, theme colors, languages, homepage copy) */
async function getSettings(req, res) {
  const { rows } = await query('SELECT key, value FROM site_settings');
  const settings = {};
  rows.forEach((r) => { settings[r.key] = r.value; });
  res.json({ settings });
}
async function updateSettings(req, res) {
  const entries = Object.entries(req.body || {});
  for (const [key, value] of entries) {
    await query(
      `INSERT INTO site_settings (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      [key, JSON.stringify(value)]
    );
  }
  await logActivity({ actorId: req.user.id, action: 'settings.update', metadata: req.body });
  res.json({ message: 'Settings updated.' });
}

/** GET /api/admin/logs */
async function getActivityLogs(req, res) {
  const limit = Math.min(parseInt(req.query.limit) || 100, 500);
  const { rows } = await query(
    `SELECT al.id, al.action, al.target_type, al.target_id, al.metadata, al.created_at, u.username AS actor
     FROM activity_logs al LEFT JOIN users u ON u.id = al.actor_id
     ORDER BY al.created_at DESC LIMIT $1`,
    [limit]
  );
  res.json({ logs: rows });
}

/** POST /api/admin/backup - dumps the database via pg_dump into /backups */
async function createBackup(req, res) {
  const backupDir = path.join(__dirname, '..', '..', 'backups');
  fs.mkdirSync(backupDir, { recursive: true });
  const filename = `backup-${new Date().toISOString().replace(/[:.]/g, '-')}.sql`;
  const filepath = path.join(backupDir, filename);

  exec(`pg_dump "${process.env.DATABASE_URL}" -f "${filepath}"`, async (err) => {
    if (err) return res.status(500).json({ error: 'Backup failed. Ensure pg_dump is installed and on PATH.' });
    await logActivity({ actorId: req.user.id, action: 'db.backup', metadata: { filename } });
    res.json({ message: 'Backup created.', filename });
  });
}

/** GET /api/admin/backups - list available backup files */
async function listBackups(req, res) {
  const backupDir = path.join(__dirname, '..', '..', 'backups');
  fs.mkdirSync(backupDir, { recursive: true });
  const files = fs.readdirSync(backupDir).filter((f) => f.endsWith('.sql'));
  res.json({ backups: files });
}

/** POST /api/admin/restore - restores the database from a named backup file */
async function restoreBackup(req, res) {
  const { filename } = req.body;
  if (!filename || filename.includes('..') || !filename.endsWith('.sql')) {
    return res.status(400).json({ error: 'Invalid backup filename.' });
  }
  const filepath = path.join(__dirname, '..', '..', 'backups', filename);
  if (!fs.existsSync(filepath)) return res.status(404).json({ error: 'Backup file not found.' });

  exec(`psql "${process.env.DATABASE_URL}" -f "${filepath}"`, async (err) => {
    if (err) return res.status(500).json({ error: 'Restore failed.' });
    await logActivity({ actorId: req.user.id, action: 'db.restore', metadata: { filename } });
    res.json({ message: 'Database restored.' });
  });
}

module.exports = {
  getStats, listUsers, setUserStatus, setUserRole, deleteUser,
  listReviewsForModeration, setReviewStatus,
  listAnnouncements, createAnnouncement, deleteAnnouncement,
  getSettings, updateSettings, getActivityLogs,
  createBackup, listBackups, restoreBackup,
};
