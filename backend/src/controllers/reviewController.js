const { query, withTransaction } = require('../config/db');

/** Recalculates and stores a game's average rating + count. */
async function recalcRating(client, gameId) {
  const { rows } = await client.query(
    `SELECT COALESCE(AVG(rating), 0) AS avg, COUNT(*) AS count
     FROM reviews WHERE game_id = $1 AND status = 'visible'`,
    [gameId]
  );
  await client.query('UPDATE games SET avg_rating = $1, rating_count = $2 WHERE id = $3', [
    Number(rows[0].avg).toFixed(2), rows[0].count, gameId,
  ]);
}

/** GET /api/games/:gameId/reviews */
async function listReviews(req, res) {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);
  const offset = (page - 1) * limit;

  const { rows } = await query(
    `SELECT r.id, r.rating, r.comment, r.created_at, u.username, u.avatar_url
     FROM reviews r JOIN users u ON u.id = r.user_id
     WHERE r.game_id = $1 AND r.status = 'visible'
     ORDER BY r.created_at DESC LIMIT $2 OFFSET $3`,
    [req.params.gameId, limit, offset]
  );
  const { rows: countRows } = await query(
    `SELECT COUNT(*) FROM reviews WHERE game_id = $1 AND status = 'visible'`, [req.params.gameId]
  );
  res.json({ reviews: rows, pagination: { page, limit, total: parseInt(countRows[0].count, 10) } });
}

/** POST /api/games/:gameId/reviews */
async function createReview(req, res) {
  const { rating, comment } = req.body;
  if (!rating || rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be between 1 and 5.' });

  const review = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO reviews (game_id, user_id, rating, comment)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (game_id, user_id) DO UPDATE SET rating = EXCLUDED.rating, comment = EXCLUDED.comment
       RETURNING *`,
      [req.params.gameId, req.user.id, rating, comment || null]
    );
    await recalcRating(client, req.params.gameId);
    return rows[0];
  });

  res.status(201).json({ review });
}

/** DELETE /api/reviews/:id (owner or moderator/admin) */
async function deleteReview(req, res) {
  const { rows } = await query('SELECT * FROM reviews WHERE id = $1', [req.params.id]);
  const review = rows[0];
  if (!review) return res.status(404).json({ error: 'Review not found.' });
  if (review.user_id !== req.user.id && !['admin', 'moderator'].includes(req.user.role)) {
    return res.status(403).json({ error: 'You cannot delete this review.' });
  }

  await withTransaction(async (client) => {
    await client.query('DELETE FROM reviews WHERE id = $1', [req.params.id]);
    await recalcRating(client, review.game_id);
  });
  res.json({ message: 'Review deleted.' });
}

/** POST /api/reviews/:id/report */
async function reportReview(req, res) {
  const { reason } = req.body;
  if (!reason) return res.status(400).json({ error: 'A reason is required.' });
  const { rows } = await query(
    'INSERT INTO review_reports (review_id, reported_by, reason) VALUES ($1, $2, $3) RETURNING *',
    [req.params.id, req.user.id, reason]
  );
  res.status(201).json({ report: rows[0] });
}

module.exports = { listReviews, createReview, deleteReview, reportReview };
