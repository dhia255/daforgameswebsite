const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth, optionalAuth, requireRole } = require('../middleware/auth');
const { uploaderFor } = require('../middleware/upload');
const ctrl = require('../controllers/gameController');

// Public / catalog
router.get('/', optionalAuth, asyncHandler(ctrl.listGames));
router.get('/featured', asyncHandler(ctrl.featuredGames));
router.get('/latest', asyncHandler(ctrl.latestGames));
router.get('/popular', asyncHandler(ctrl.popularGames));
router.get('/preorders', asyncHandler(ctrl.preorderGames));
router.get('/:slug', optionalAuth, asyncHandler(ctrl.getGameBySlug));

// Admin-only management
router.post('/', requireAuth, requireRole('admin'), asyncHandler(ctrl.createGame));
router.put('/:id', requireAuth, requireRole('admin'), asyncHandler(ctrl.updateGame));
router.patch('/:id/status', requireAuth, requireRole('admin'), asyncHandler(ctrl.setGameStatus));
router.delete('/:id', requireAuth, requireRole('admin'), asyncHandler(ctrl.deleteGame));
router.post(
  '/:id/screenshots',
  requireAuth, requireRole('admin'),
  uploaderFor('screenshots').array('screenshots', 10),
  asyncHandler(ctrl.addScreenshots)
);
router.post('/:id/changelog', requireAuth, requireRole('admin'), asyncHandler(ctrl.addChangelogEntry));

// Authenticated download tracking (works for anonymous too, just not logged to a user)
router.post('/:id/download', optionalAuth, asyncHandler(ctrl.recordDownload));

module.exports = router;
