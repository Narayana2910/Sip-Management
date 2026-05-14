const express = require('express');
const router = express.Router();
const {getFundsController,updateNavController} = require('../controllers/fundController');
const {
    authenticate,
    requireAdmin
} = require('../middleware/authMiddleware');

router.use(authenticate, requireAdmin);

router.get('/', getFundsController);
router.put('/:fundId/nav',updateNavController);

module.exports = router;
