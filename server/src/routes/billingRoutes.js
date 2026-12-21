const express = require('express');
const protect = require('../middleware/auth');
const { getBillingSummary } = require('../controllers/billingController');

const router = express.Router();

router.use(protect);
router.get('/summary', getBillingSummary);

module.exports = router;
