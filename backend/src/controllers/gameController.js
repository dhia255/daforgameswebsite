const slugify = require('slugify');
const { query, withTransaction } = require('../config/db');
const { logActivity } = require('../utils/activityLog');

/**
 * GET /api/games
 * Query params: page, limit, search, category, tag, sort (newest|popular|top_rated|price_low|price_high), status
 * Public callers only ever see status=published; admins may pass status explicitly.
 */
async function listGames(req, res) {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 12, 48);
  const offset = (page - 1) * limit;

  const conditions = [];
  const params = [];
  let idx = 1;

  const isAdminView = req.user && ['admin', 'moderator'].includes(req.user.role) && req.query.status;
  conditions.push(`g.status = $${idx++}`);
  params.push(isAdminView ? req.query.status : 'published');

  if (req.query.search) {
    conditions.push(`(to_tsvector('english', g.title) @@ plainto_tsquery('english', $${idx}) OR g.title ILIKE $${idx + 1})`);
    params.push(req.query.search, `%${req.query.search}%`);
    idx += 2;
  }
  if (req.query.category) {
    conditions.push(`c.slug = $${idx++}`);
    params.push(req.query.category);
  }
  if (req.query.tag) {
    conditions.push(`t.slug = $${idx++}`);
    params.push(req.query.tag);
  }
  if (req.query.freeOnly === 'true') {
    conditions.push(`g.price_cents = 0`);
  }

  const sortMap = {
    newest: 'g.release_date DESC NULLS LAST, g.created_at DESC',
    popular: 'g.downloads_count DESC',
    top_rated: 'g.avg_rating DESC, g.rating_count DESC',
    price_low: 'g.price_cents ASC',
    price_high: 'g.price_cents DESC',
  };
  const orderBy = sortMap[req.query.sort] || sortMap.newest;

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const sql = `
    SELECT DISTINCT g.id, g.title, g.slug, g.short_description, g.cover_image_url,
      g.price_cents, g.avg_rating, g.rating_count, g.downloads_count, g.is_featured,
      g.is_preorder, g.release_date, c.name AS category_name, c.slug AS category_slug
    FROM games g
    LEFT JOIN categories c ON c.id = g.category_id
    LEFT JOIN game_tags gt ON gt.game_id = g.id
    LEFT JOIN tags t ON t.id = gt.tag_id
    ${whereClause}
    ORDER BY ${orderBy}
    LIMIT $${idx++} OFFSET $${idx++}
  `;
  params.push(limit, offset);

  const countSql = `
    SELECT COUNT(DISTINCT g.id) AS total
    FROM games g
    LEFT JOIN categories c ON c.id = g.category_id
    LEFT JOIN game_tags gt ON gt.game_id = g.id
    LEFT JOIN tags t ON t.id = gt.tag_id
    ${whereClause}
  `;

  const [{ rows }, { rows: countRows }] = await Promise.all([
    query(sql, params),
    query(countSql, params.slice(0, params.length - 2)),
  ]);

  const total = parseInt(countRows[0].total, 10);
  res.json({
    games: rows,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

/** GET /api/games/featured */
async function featuredGames(req, res) {
  const { rows } = await query(
    `SELECT id, title, slug, short_description, cover_image_url, banner_image_url, avg_rating
     FROM games WHERE status = 'published' AND is_featured = TRUE
     ORDER BY updated_at DESC LIMIT 6`
  );
  res.json({ games: rows });
}

/** GET /api/games/latest */
async function latestGames(req, res) {
  const { rows } = await query(
    `SELECT id, title, slug, short_description, cover_image_url, price_cents, avg_rating, release_date
     FROM games WHERE status = 'published'
     ORDER BY release_date DESC NULLS LAST, created_at DESC LIMIT 8`
  );
  res.json({ games: rows });
}

/** GET /api/games/popular */
async function popularGames(req, res) {
  const { rows } = await query(
    `SELECT id, title, slug, short_description, cover_image_url, price_cents, avg_rating, downloads_count
     FROM games WHERE status = 'published'
     ORDER BY downloads_count DESC LIMIT 8`
  );
  res.json({ games: rows });
}

/** GET /api/games/preorders */
async function preorderGames(req, res) {
  const { rows } = await query(
    `SELECT id, title, slug, short_description, cover_image_url, preorder_release_at, price_cents
     FROM games WHERE status = 'published' AND is_preorder = TRUE AND preorder_release_at > now()
     ORDER BY preorder_release_at ASC`
  );
  res.json({ games: rows });
}

/** GET /api/games/:slug */
async function getGameBySlug(req, res) {
  const { rows } = await query(
    `SELECT g.*, d.name AS developer_name, d.website AS developer_website,
            d.logo_url AS developer_logo, d.description AS developer_description,
            c.name AS category_name, c.slug AS category_slug
     FROM games g
     LEFT JOIN developers d ON d.id = g.developer_id
     LEFT JOIN categories c ON c.id = g.category_id
     WHERE g.slug = $1`,
    [req.params.slug]
  );
  const game = rows[0];
  if (!game) return res.status(404).json({ error: 'Game not found.' });
  if (game.status !== 'published' && !(req.user && ['admin', 'moderator'].includes(req.user.role))) {
    return res.status(404).json({ error: 'Game not found.' });
  }

  const [screenshots, tags, changelog] = await Promise.all([
    query('SELECT image_url FROM game_screenshots WHERE game_id = $1 ORDER BY sort_order', [game.id]),
    query('SELECT t.name, t.slug FROM tags t JOIN game_tags gt ON gt.tag_id = t.id WHERE gt.game_id = $1', [game.id]),
    query('SELECT version, notes, released_at FROM game_changelog WHERE game_id = $1 ORDER BY released_at DESC', [game.id]),
  ]);

  query('UPDATE games SET views_count = views_count + 1 WHERE id = $1', [game.id]).catch(() => {});

  res.json({
    game: {
      ...game,
      screenshots: screenshots.rows.map((r) => r.image_url),
      tags: tags.rows,
      changelog: changelog.rows,
    },
  });
}

/** POST /api/games (admin) */
async function createGame(req, res) {
  const b = req.body;
  const slug = slugify(b.title, { lower: true, strict: true });

  const result = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO games (
        title, slug, short_description, description, developer_id, category_id,
        cover_image_url, banner_image_url, trailer_url, version, file_size_mb,
        download_url, min_requirements, rec_requirements, release_date,
        is_preorder, preorder_release_at, price_cents, created_by
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
      RETURNING *`,
      [
        b.title, slug, b.shortDescription, b.description, b.developerId || null, b.categoryId || null,
        b.coverImageUrl, b.bannerImageUrl, b.trailerUrl, b.version || '1.0.0', b.fileSizeMb,
        b.downloadUrl, b.minRequirements || null, b.recRequirements || null, b.releaseDate || null,
        !!b.isPreorder, b.preorderReleaseAt || null, b.priceCents || 0, req.user.id,
      ]
    );
    const game = rows[0];

    if (Array.isArray(b.tagIds) && b.tagIds.length) {
      const values = b.tagIds.map((tagId, i) => `($1, $${i + 2})`).join(',');
      await client.query(`INSERT INTO game_tags (game_id, tag_id) VALUES ${values}`, [game.id, ...b.tagIds]);
    }
    return game;
  });

  await logActivity({ actorId: req.user.id, action: 'game.create', targetType: 'game', targetId: result.id, metadata: { title: result.title } });
  res.status(201).json({ game: result });
}

/** PUT /api/games/:id (admin) */
async function updateGame(req, res) {
  const b = req.body;
  const fields = [];
  const params = [];
  let idx = 1;

  const map = {
    title: 'title', shortDescription: 'short_description', description: 'description',
    developerId: 'developer_id', categoryId: 'category_id', coverImageUrl: 'cover_image_url',
    bannerImageUrl: 'banner_image_url', trailerUrl: 'trailer_url', version: 'version',
    fileSizeMb: 'file_size_mb', downloadUrl: 'download_url', minRequirements: 'min_requirements',
    recRequirements: 'rec_requirements', releaseDate: 'release_date', isPreorder: 'is_preorder',
    preorderReleaseAt: 'preorder_release_at', priceCents: 'price_cents', isFeatured: 'is_featured',
    status: 'status',
  };
  for (const [key, column] of Object.entries(map)) {
    if (b[key] !== undefined) {
      fields.push(`${column} = $${idx++}`);
      params.push(b[key]);
    }
  }
  if (b.title) {
    fields.push(`slug = $${idx++}`);
    params.push(slugify(b.title, { lower: true, strict: true }));
  }
  if (!fields.length) return res.status(400).json({ error: 'No fields to update.' });

  params.push(req.params.id);
  const { rows } = await query(`UPDATE games SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`, params);
  if (!rows[0]) return res.status(404).json({ error: 'Game not found.' });

  await logActivity({ actorId: req.user.id, action: 'game.update', targetType: 'game', targetId: req.params.id });
  res.json({ game: rows[0] });
}

/** PATCH /api/games/:id/status (admin) - publish / unpublish */
async function setGameStatus(req, res) {
  const { status } = req.body;
  if (!['draft', 'published', 'unpublished'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }
  const { rows } = await query('UPDATE games SET status = $1 WHERE id = $2 RETURNING id, title, status', [status, req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Game not found.' });
  await logActivity({ actorId: req.user.id, action: `game.${status}`, targetType: 'game', targetId: req.params.id });
  res.json({ game: rows[0] });
}

/** DELETE /api/games/:id (admin) */
async function deleteGame(req, res) {
  const { rows } = await query('DELETE FROM games WHERE id = $1 RETURNING id, title', [req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Game not found.' });
  await logActivity({ actorId: req.user.id, action: 'game.delete', targetType: 'game', targetId: req.params.id, metadata: { title: rows[0].title } });
  res.json({ message: 'Game deleted.' });
}

/** POST /api/games/:id/screenshots (admin) */
async function addScreenshots(req, res) {
  const files = req.files || [];
  if (!files.length) return res.status(400).json({ error: 'No files uploaded.' });
  const inserted = [];
  for (const [i, file] of files.entries()) {
    const url = `/uploads/screenshots/${file.filename}`;
    const { rows } = await query(
      'INSERT INTO game_screenshots (game_id, image_url, sort_order) VALUES ($1, $2, $3) RETURNING *',
      [req.params.id, url, i]
    );
    inserted.push(rows[0]);
  }
  res.status(201).json({ screenshots: inserted });
}

/** POST /api/games/:id/changelog (admin) */
async function addChangelogEntry(req, res) {
  const { version, notes } = req.body;
  if (!version || !notes) return res.status(400).json({ error: 'Version and notes are required.' });
  const { rows } = await query(
    'INSERT INTO game_changelog (game_id, version, notes) VALUES ($1, $2, $3) RETURNING *',
    [req.params.id, version, notes]
  );
  res.status(201).json({ entry: rows[0] });
}

/** POST /api/games/:id/download */
async function recordDownload(req, res) {
  const { rows } = await query('SELECT id, download_url, title FROM games WHERE id = $1 AND status = $2', [req.params.id, 'published']);
  const game = rows[0];
  if (!game) return res.status(404).json({ error: 'Game not found.' });

  await query('UPDATE games SET downloads_count = downloads_count + 1 WHERE id = $1', [game.id]);
  if (req.user) {
    await query(
      'INSERT INTO download_history (user_id, game_id, ip_address) VALUES ($1, $2, $3)',
      [req.user.id, game.id, req.ip]
    );
  }
  res.json({ downloadUrl: game.download_url });
}

module.exports = {
  listGames, featuredGames, latestGames, popularGames, preorderGames,
  getGameBySlug, createGame, updateGame, setGameStatus, deleteGame,
  addScreenshots, addChangelogEntry, recordDownload,
};
