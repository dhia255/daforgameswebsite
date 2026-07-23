const { query } = require('../config/db');

/** Records an entry in the audit trail. Never throws - logging must not break the main flow. */
async function logActivity({ actorId, action, targetType, targetId, metadata }) {
  try {
    await query(
      `INSERT INTO activity_logs (actor_id, action, target_type, target_id, metadata)
       VALUES ($1, $2, $3, $4, $5)`,
      [actorId || null, action, targetType || null, targetId || null, metadata ? JSON.stringify(metadata) : null]
    );
  } catch (err) {
    console.error('Failed to write activity log:', err.message);
  }
}

module.exports = { logActivity };
