const express = require('express');
const { getBudget, setBudget } = require('../controllers/budgetController');
const protect = require('../middleware/auth');
const { validateBudget } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

// GET /api/budget - Returns the user's budget
router.get('/', getBudget);

// PUT /api/budget - Sets the user's budget
router.put('/', validateBudget, setBudget);

module.exports = router;
