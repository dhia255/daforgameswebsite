const sanitizeHtml = require('sanitize-html');

/**
 * Recursively strips executable HTML/script content from every string in
 * req.body / req.query / req.params. This is defense-in-depth on top of:
 *  - parameterized SQL (src/config/db.js) which is the real SQLi defense
 *  - output-side escaping done by React on the frontend
 * Rich text fields (e.g. review comments) are allowed a very small safe
 * subset of formatting tags; everything else is stripped to plain text.
 */
function deepSanitize(value) {
  if (typeof value === 'string') {
    return sanitizeHtml(value, {
      allowedTags: ['b', 'i', 'em', 'strong', 'br'],
      allowedAttributes: {},
    }).trim();
  }
  if (Array.isArray(value)) return value.map(deepSanitize);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value)) out[key] = deepSanitize(value[key]);
    return out;
  }
  return value;
}

function sanitizeRequest(req, res, next) {
  if (req.body) req.body = deepSanitize(req.body);
  if (req.query) req.query = deepSanitize(req.query);
  if (req.params) req.params = deepSanitize(req.params);
  next();
}

module.exports = { sanitizeRequest, deepSanitize };
