const slugify = require('slugify');
const { query } = require('../config/db');

async function listCategories(req, res) {
  const { rows } = await query(
    `SELECT c.*, COUNT(g.id) FILTER (WHERE g.status = 'published') AS game_count
     FROM categories c LEFT JOIN games g ON g.category_id = c.id
     GROUP BY c.id ORDER BY c.name`
  );
  res.json({ categories: rows });
}

async function createCategory(req, res) {
  const { name, icon } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required.' });
  const { rows } = await query(
    'INSERT INTO categories (name, slug, icon) VALUES ($1, $2, $3) RETURNING *',
    [name, slugify(name, { lower: true, strict: true }), icon || null]
  );
  res.status(201).json({ category: rows[0] });
}

async function deleteCategory(req, res) {
  await query('DELETE FROM categories WHERE id = $1', [req.params.id]);
  res.json({ message: 'Category deleted.' });
}

async function listTags(req, res) {
  const { rows } = await query('SELECT * FROM tags ORDER BY name');
  res.json({ tags: rows });
}

async function createTag(req, res) {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required.' });
  const { rows } = await query(
    'INSERT INTO tags (name, slug) VALUES ($1, $2) RETURNING *',
    [name, slugify(name, { lower: true, strict: true })]
  );
  res.status(201).json({ tag: rows[0] });
}

async function deleteTag(req, res) {
  await query('DELETE FROM tags WHERE id = $1', [req.params.id]);
  res.json({ message: 'Tag deleted.' });
}

module.exports = { listCategories, createCategory, deleteCategory, listTags, createTag, deleteTag };
