const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth } = require('../middleware/auth');
const ctrl = require('../controllers/preorderController');

router.get('/me', requireAuth, asyncHandler(ctrl.myPreorders));
router.post('/:gameId', requireAuth, asyncHandler(ctrl.createPreorder));
router.delete('/:gameId', requireAuth, asyncHandler(ctrl.cancelPreorder));

module.exports = router;
