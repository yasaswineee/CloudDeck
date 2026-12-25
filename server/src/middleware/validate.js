const { validationResult } = require('express-validator');

/**
 * Checks express-validator results and returns a 400 JSON error if invalid.
 */
function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      details: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  return next();
}

/**
 * Budget validation: must be a number >= 0, or null. Reject strings and objects
 * (NoSQL injection safety). Applied as express-validator middleware.
 */
function validateBudget(req, res, next) {
  const budget = req.body ? req.body.budget : undefined;

  // Allow null (no budget)
  if (budget === null || budget === undefined) {
    return next();
  }

  // Reject non-number types (strings, objects, arrays)
  if (typeof budget !== 'number') {
    return res.status(400).json({
      success: false,
      message: 'Budget must be a number or null',
    });
  }

  // Reject NaN and Infinity
  if (!Number.isFinite(budget)) {
    return res.status(400).json({
      success: false,
      message: 'Budget must be a finite number',
    });
  }

  // Reject negative numbers
  if (budget < 0) {
    return res.status(400).json({
      success: false,
      message: 'Budget must be >= 0',
    });
  }

  return next();
}

module.exports = { validateRequest, validateBudget };
