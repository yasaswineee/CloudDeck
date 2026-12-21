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

module.exports = validateRequest;
