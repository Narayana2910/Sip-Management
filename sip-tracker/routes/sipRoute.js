const express = require('express');
const router = express.Router();
const {
    getSipsController,
    getSipController,
    createSipController,
    processSipController,
    getSipTransactionsController
} = require('../controllers/sipController');
const {
    authenticate,
    requireAdmin
} = require('../middleware/authMiddleware');

router.use(authenticate, requireAdmin);

router.get('/', getSipsController);
router.post('/', createSipController);

router.get('/:sipId', getSipController);

router.post(
    '/:sipId/process',
    processSipController
);

router.get(
    '/:sipId/transactions',
    getSipTransactionsController
);

module.exports = router;
