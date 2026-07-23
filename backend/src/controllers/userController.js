const { query } = require('../config/db');

/** GET /api/users/me/profile */
async function getProfile(req, res) {
  const { rows } = await query(
    `SELECT id, username, email, avatar_url, role, preferred_language, created_at FROM users WHERE id = $1`,
    [req.user.id]
  );
  res.json({ profile: rows[0] });
}

/** PUT /api/users/me/profile */
async function updateProfile(req, res) {
  const { username, preferredLanguage } = req.body;
  const fields = [];
  const params = [];
  let idx = 1;
  if (username) { fields.push(`username = $${idx++}`); params.push(username); }
  if (preferredLanguage) { fields.push(`preferred_language = $${idx++}`); params.push(preferredLanguage); }
  if (!fields.length) return res.status(400).json({ error: 'Nothing to update.' });

  params.push(req.user.id);
  const { rows } = await query(
    `UPDATE users SET ${fields.join(', ')} WHERE id = $${idx} RETURNING id, username, email, avatar_url, preferred_language`,
    params
  );
  res.json({ profile: rows[0] });
}

/** POST /api/users/me/avatar */
async function uploadAvatar(req, res) {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });
  const url = `/uploads/avatars/${req.file.filename}`;
  await query('UPDATE users SET avatar_url = $1 WHERE id = $2', [url, req.user.id]);
  res.json({ avatarUrl: url });
}

/** GET /api/users/me/wishlist */
async function getWishlist(req, res) {
  const { rows } = await query(
    `SELECT g.id, g.title, g.slug, g.cover_image_url, g.price_cents, g.avg_rating, w.added_at
     FROM wishlists w JOIN games g ON g.id = w.game_id
     WHERE w.user_id = $1 ORDER BY w.added_at DESC`,
    [req.user.id]
  );
  res.json({ wishlist: rows });
}

/** POST /api/users/me/wishlist/:gameId */
async function addToWishlist(req, res) {
  await query(
    `INSERT INTO wishlists (user_id, game_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
    [req.user.id, req.params.gameId]
  );
  res.status(201).json({ message: 'Added to wishlist.' });
}

/** DELETE /api/users/me/wishlist/:gameId */
async function removeFromWishlist(req, res) {
  await query('DELETE FROM wishlists WHERE user_id = $1 AND game_id = $2', [req.user.id, req.params.gameId]);
  res.json({ message: 'Removed from wishlist.' });
}

/** GET /api/users/me/favorites */
async function getFavorites(req, res) {
  const { rows } = await query(
    `SELECT g.id, g.title, g.slug, g.cover_image_url, g.price_cents, g.avg_rating, f.added_at
     FROM favorites f JOIN games g ON g.id = f.game_id
     WHERE f.user_id = $1 ORDER BY f.added_at DESC`,
    [req.user.id]
  );
  res.json({ favorites: rows });
}

/** POST /api/users/me/favorites/:gameId */
async function addToFavorites(req, res) {
  await query(
    `INSERT INTO favorites (user_id, game_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
    [req.user.id, req.params.gameId]
  );
  res.status(201).json({ message: 'Added to favorites.' });
}

/** DELETE /api/users/me/favorites/:gameId */
async function removeFromFavorites(req, res) {
  await query('DELETE FROM favorites WHERE user_id = $1 AND game_id = $2', [req.user.id, req.params.gameId]);
  res.json({ message: 'Removed from favorites.' });
}

/** GET /api/users/me/downloads */
async function getDownloadHistory(req, res) {
  const { rows } = await query(
    `SELECT g.id, g.title, g.slug, g.cover_image_url, dh.downloaded_at
     FROM download_history dh JOIN games g ON g.id = dh.game_id
     WHERE dh.user_id = $1 ORDER BY dh.downloaded_at DESC`,
    [req.user.id]
  );
  res.json({ downloads: rows });
}

module.exports = {
  getProfile, updateProfile, uploadAvatar,
  getWishlist, addToWishlist, removeFromWishlist,
  getFavorites, addToFavorites, removeFromFavorites,
  getDownloadHistory,
};
