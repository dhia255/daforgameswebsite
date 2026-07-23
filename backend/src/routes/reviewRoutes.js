const router = require('express').Router({ mergeParams: true });
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth } = require('../middleware/auth');
const ctrl = require('../controllers/reviewController');

// Nested under /api/games/:gameId/reviews
router.get('/', asyncHandler(ctrl.listReviews));
router.post('/', requireAuth, asyncHandler(ctrl.createReview));

module.exports = router;

// Standalone /api/reviews/:id actions are exported separately for app.js to mount.
const standalone = require('express').Router();
standalone.delete('/:id', requireAuth, asyncHandler(ctrl.deleteReview));
standalone.post('/:id/report', requireAuth, asyncHandler(ctrl.reportReview));
module.exports.standalone = standalone;
