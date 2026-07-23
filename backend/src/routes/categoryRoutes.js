const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth, requireRole } = require('../middleware/auth');
const ctrl = require('../controllers/categoryController');

router.get('/categories', asyncHandler(ctrl.listCategories));
router.post('/categories', requireAuth, requireRole('admin'), asyncHandler(ctrl.createCategory));
router.delete('/categories/:id', requireAuth, requireRole('admin'), asyncHandler(ctrl.deleteCategory));

router.get('/tags', asyncHandler(ctrl.listTags));
router.post('/tags', requireAuth, requireRole('admin'), asyncHandler(ctrl.createTag));
router.delete('/tags/:id', requireAuth, requireRole('admin'), asyncHandler(ctrl.deleteTag));

module.exports = router;
