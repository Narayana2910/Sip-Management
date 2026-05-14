const express = require('express')
const router = express.Router()
const {
    authenticate,
    requireAdmin
} = require('../middleware/authMiddleware')
const {
    getInvestorsController,
    getInvestorController,
    getHoldingsController,
    getNetworthController,
    getTransactionsController
} = require('../controllers/investorController')

router.use(authenticate, requireAdmin)
router.get('/', getInvestorsController);
router.get('/:investorId', getInvestorController);
router.get('/:investorId/holdings',getHoldingsController);
router.get('/:investorId/networth',getNetworthController);
router.get('/:investorId/transactions',getTransactionsController);


module.exports = router
