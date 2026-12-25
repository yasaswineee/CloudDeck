const Instance = require('../models/Instance');
const UsageRecord = require('../models/UsageRecord');
const { INSTANCE_PRICES } = require('../config/pricing');
const { getNextStatus } = require('../utils/stateMachine');
const { calculateUsageCost, wouldExceedBudget } = require('../utils/billing');

const MAX_ACTIVE_INSTANCES = 5;

/**
 * Checks whether launching or starting an instance with `pricePerHour` would
 * exceed the user's budget (using current usage + 24h projection).
 */
async function checkBudgetLimit(user, pricePerHour) {
  if (user.budget === null || user.budget === undefined) {
    return null;
  }

  const records = await UsageRecord.find({ owner: user._id });
  const { totalCost } = calculateUsageCost(records);
  const { exceeded, projectedCost } = wouldExceedBudget(totalCost, pricePerHour, user.budget);

  if (exceeded) {
    return `Budget exceeded: projected 24h cost (₹${projectedCost}) exceeds your ₹${user.budget} budget`;
  }
  return null;
}

/**
 * Finds an instance by ID only if it belongs to userId.
 * Returns null if not found or owned by someone else (caller returns 404).
 */
async function findOwnedInstance(instanceId, userId) {
  return Instance.findOne({ _id: instanceId, owner: userId });
}

/**
 * POST /api/instances
 * Launches a new instance if user has fewer than 5 non-terminated instances.
 */
async function launchInstance(req, res, next) {
  try {
    const { name, size } = req.body;

    const activeCount = await Instance.countDocuments({
      owner: req.user._id,
      status: { $ne: 'terminated' },
    });

    if (activeCount >= MAX_ACTIVE_INSTANCES) {
      return res.status(409).json({
        success: false,
        message: `Quota exceeded: you can have at most ${MAX_ACTIVE_INSTANCES} non-terminated instances`,
      });
    }

    const pricePerHour = INSTANCE_PRICES[size];

    const budgetError = await checkBudgetLimit(req.user, pricePerHour);
    if (budgetError) {
      return res.status(409).json({
        success: false,
        message: budgetError,
      });
    }

    const instance = await Instance.create({
      owner: req.user._id,
      name,
      size,
      pricePerHour,
      status: 'pending',
    });

    return res.status(201).json({
      success: true,
      instance,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/instances
 * Lists all instances belonging to the logged-in user.
 */
async function listInstances(req, res, next) {
  try {
    const instances = await Instance.find({ owner: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: instances.length,
      instances,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/instances/:id
 * Returns one owned instance along with its usage records.
 */
async function getInstanceById(req, res, next) {
  try {
    const instance = await findOwnedInstance(req.params.id, req.user._id);
    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance not found',
      });
    }

    const usageRecords = await UsageRecord.find({
      instance: instance._id,
      owner: req.user._id,
    }).sort({ startedAt: -1 });

    const usageSummary = calculateUsageCost(usageRecords);

    return res.status(200).json({
      success: true,
      instance,
      usageRecords,
      usageSummary,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Shared state-transition handler for start, stop, and terminate.
 */
function createTransitionHandler(action) {
  return async (req, res, next) => {
    try {
      const instance = await findOwnedInstance(req.params.id, req.user._id);
      if (!instance) {
        return res.status(404).json({
          success: false,
          message: 'Instance not found',
        });
      }

      const previousStatus = instance.status;
      const nextStatus = getNextStatus(previousStatus, action);

      if (action === 'start') {
        const budgetError = await checkBudgetLimit(req.user, instance.pricePerHour);
        if (budgetError) {
          return res.status(409).json({
            success: false,
            message: budgetError,
          });
        }
      }

      // Atomically claim the state transition so concurrent double-clicks cannot both succeed
      const updatedInstance = await Instance.findOneAndUpdate(
        { _id: instance._id, owner: req.user._id, status: previousStatus },
        { $set: { status: nextStatus } },
        { new: true }
      );

      if (!updatedInstance) {
        return res.status(409).json({
          success: false,
          message: 'Instance state changed concurrently, please refresh and retry',
        });
      }

      if (action === 'start') {
        await UsageRecord.create({
          instance: updatedInstance._id,
          owner: req.user._id,
          startedAt: new Date(),
          stoppedAt: null,
          pricePerHour: updatedInstance.pricePerHour,
        });
      } else if (action === 'stop' || (action === 'terminate' && previousStatus === 'running')) {
        await UsageRecord.findOneAndUpdate(
          { instance: updatedInstance._id, stoppedAt: null },
          { stoppedAt: new Date() },
          { new: true }
        );
      }

      return res.status(200).json({
        success: true,
        instance: updatedInstance,
      });
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = {
  launchInstance,
  listInstances,
  getInstanceById,
  startInstance: createTransitionHandler('start'),
  stopInstance: createTransitionHandler('stop'),
  terminateInstance: createTransitionHandler('terminate'),
};
