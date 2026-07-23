const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth } = require('../middleware/auth');
const { uploaderFor } = require('../middleware/upload');
const ctrl = require('../controllers/userController');

router.get('/me/profile', requireAuth, asyncHandler(ctrl.getProfile));
router.put('/me/profile', requireAuth, asyncHandler(ctrl.updateProfile));
router.post('/me/avatar', requireAuth, uploaderFor('avatars').single('avatar'), asyncHandler(ctrl.uploadAvatar));

router.get('/me/wishlist', requireAuth, asyncHandler(ctrl.getWishlist));
router.post('/me/wishlist/:gameId', requireAuth, asyncHandler(ctrl.addToWishlist));
router.delete('/me/wishlist/:gameId', requireAuth, asyncHandler(ctrl.removeFromWishlist));

router.get('/me/favorites', requireAuth, asyncHandler(ctrl.getFavorites));
router.post('/me/favorites/:gameId', requireAuth, asyncHandler(ctrl.addToFavorites));
router.delete('/me/favorites/:gameId', requireAuth, asyncHandler(ctrl.removeFromFavorites));

router.get('/me/downloads', requireAuth, asyncHandler(ctrl.getDownloadHistory));

module.exports = router;
