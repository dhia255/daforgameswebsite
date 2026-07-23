const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth, requireRole } = require('../middleware/auth');
const { uploaderFor } = require('../middleware/upload');
const ctrl = require('../controllers/adminController');
const preorderCtrl = require('../controllers/preorderController');

// Every route below requires a logged-in admin.
router.use(requireAuth, requireRole('admin'));

router.get('/stats', asyncHandler(ctrl.getStats));

router.get('/users', asyncHandler(ctrl.listUsers));
router.patch('/users/:id/status', asyncHandler(ctrl.setUserStatus));
router.patch('/users/:id/role', asyncHandler(ctrl.setUserRole));
router.delete('/users/:id', asyncHandler(ctrl.deleteUser));

router.get('/reviews', asyncHandler(ctrl.listReviewsForModeration));
router.patch('/reviews/:id/status', asyncHandler(ctrl.setReviewStatus));

router.get('/announcements', asyncHandler(ctrl.listAnnouncements));
router.post('/announcements', asyncHandler(ctrl.createAnnouncement));
router.delete('/announcements/:id', asyncHandler(ctrl.deleteAnnouncement));

router.get('/preorders', asyncHandler(preorderCtrl.listAllPreorders));

router.get('/settings', asyncHandler(ctrl.getSettings));
router.put('/settings', asyncHandler(ctrl.updateSettings));
router.post(
  '/settings/logo',
  uploaderFor('banners').single('logo'),
  asyncHandler((req, res) => res.json({ url: `/uploads/banners/${req.file.filename}` }))
);

router.get('/logs', asyncHandler(ctrl.getActivityLogs));

router.get('/backups', asyncHandler(ctrl.listBackups));
router.post('/backup', asyncHandler(ctrl.createBackup));
router.post('/restore', asyncHandler(ctrl.restoreBackup));

// Admin-side game media uploads (banners/thumbnails/trailers/build files)
router.post('/upload/banner', uploaderFor('banners').single('file'), asyncHandler((req, res) => res.json({ url: `/uploads/banners/${req.file.filename}` })));
router.post('/upload/thumbnail', uploaderFor('thumbnails').single('file'), asyncHandler((req, res) => res.json({ url: `/uploads/thumbnails/${req.file.filename}` })));
router.post('/upload/trailer', uploaderFor('trailers').single('file'), asyncHandler((req, res) => res.json({ url: `/uploads/trailers/${req.file.filename}` })));
router.post('/upload/build', uploaderFor('builds').single('file'), asyncHandler((req, res) => res.json({ url: `/uploads/builds/${req.file.filename}` })));

module.exports = router;
