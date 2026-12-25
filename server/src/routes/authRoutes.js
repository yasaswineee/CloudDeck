const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe } = require('../controllers/authController');
const protect = require('../middleware/auth');
const { validateRequest, validateBudget } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/register',
  [
    body('name')
      .isString()
      .withMessage('Name must be a string')
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be between 2 and 50 characters'),
    body('email')
      .isString()
      .withMessage('Email must be a string')
      .trim()
      .isEmail()
      .withMessage('Please provide a valid email'),
    body('password')
      .isString()
      .withMessage('Password must be a string')
      .isLength({ min: 6, max: 128 })
      .withMessage('Password must be at least 6 characters'),
  ],
  validateRequest,
  register
);

router.post(
  '/login',
  [
    body('email')
      .isString()
      .withMessage('Email must be a string')
      .trim()
      .isEmail()
      .withMessage('Please provide a valid email'),
    body('password')
      .isString()
      .withMessage('Password must be a string')
      .notEmpty()
      .withMessage('Password is required'),
  ],
  validateRequest,
  login
);

router.get('/me', protect, getMe);

module.exports = router;
