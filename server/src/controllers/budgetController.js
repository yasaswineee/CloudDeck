const User = require('../models/User');

/**
 * GET /api/budget
 * Returns the logged-in user's budget (null means no budget).
 */
async function getBudget(req, res) {
  return res.status(200).json({
    success: true,
    budget: req.user.budget,
  });
}

/**
 * PUT /api/budget
 * Sets the logged-in user's budget (number >= 0 or null).
 */
async function setBudget(req, res, next) {
  try {
    const budget = req.body ? req.body.budget : undefined;

    const user = await User.findById(req.user._id);
    user.budget = budget === undefined ? null : budget;
    await user.save();

    return res.status(200).json({
      success: true,
      budget: user.budget,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getBudget, setBudget };
