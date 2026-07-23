const { query } = require('../config/db');

/** POST /api/preorders/:gameId */
async function createPreorder(req, res) {
  const { rows: gameRows } = await query(
    `SELECT id, title, is_preorder, preorder_release_at FROM games WHERE id = $1`, [req.params.gameId]
  );
  const game = gameRows[0];
  if (!game) return res.status(404).json({ error: 'Game not found.' });
  if (!game.is_preorder) return res.status(400).json({ error: 'This game is not available for pre-order.' });

  const { rows } = await query(
    `INSERT INTO preorders (user_id, game_id) VALUES ($1, $2)
     ON CONFLICT (user_id, game_id) DO UPDATE SET status = 'confirmed'
     RETURNING *`,
    [req.user.id, req.params.gameId]
  );
  res.status(201).json({ preorder: rows[0] });
}

/** DELETE /api/preorders/:gameId */
async function cancelPreorder(req, res) {
  await query(
    `UPDATE preorders SET status = 'cancelled' WHERE user_id = $1 AND game_id = $2`,
    [req.user.id, req.params.gameId]
  );
  res.json({ message: 'Pre-order cancelled.' });
}

/** GET /api/preorders/me */
async function myPreorders(req, res) {
  const { rows } = await query(
    `SELECT p.id, p.status, p.created_at, g.id AS game_id, g.title, g.slug, g.cover_image_url, g.preorder_release_at
     FROM preorders p JOIN games g ON g.id = p.game_id
     WHERE p.user_id = $1 AND p.status = 'confirmed'
     ORDER BY g.preorder_release_at ASC`,
    [req.user.id]
  );
  res.json({ preorders: rows });
}

/** GET /api/admin/preorders (admin) */
async function listAllPreorders(req, res) {
  const { rows } = await query(
    `SELECT p.id, p.status, p.created_at, u.username, u.email, g.title AS game_title, g.preorder_release_at
     FROM preorders p JOIN users u ON u.id = p.user_id JOIN games g ON g.id = p.game_id
     ORDER BY p.created_at DESC LIMIT 200`
  );
  res.json({ preorders: rows });
}

module.exports = { createPreorder, cancelPreorder, myPreorders, listAllPreorders };
