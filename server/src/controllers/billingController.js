const Instance = require('../models/Instance');
const UsageRecord = require('../models/UsageRecord');
const { calculateUsageCost, roundMoney, getBudgetStatus } = require('../utils/billing');

/**
 * GET /api/billing/summary
 * Returns total cost, active/running counts, and per-instance billing breakdown
 * for the logged-in user across all usage records so far.
 */
async function getBillingSummary(req, res, next) {
  try {
    const userId = req.user._id;
    const now = new Date();

    const [instances, usageRecords] = await Promise.all([
      Instance.find({ owner: userId }).sort({ createdAt: -1 }),
      UsageRecord.find({ owner: userId }),
    ]);

    // Group usage records by instance ID string
    const recordsByInstance = new Map();
    for (const record of usageRecords) {
      const key = record.instance.toString();
      if (!recordsByInstance.has(key)) {
        recordsByInstance.set(key, []);
      }
      recordsByInstance.get(key).push(record);
    }

    let activeCount = 0;
    let runningCount = 0;
    let rawTotalCost = 0;

    const perInstance = instances.map((inst) => {
      if (inst.status !== 'terminated') {
        activeCount += 1;
      }
      if (inst.status === 'running') {
        runningCount += 1;
      }

      const records = recordsByInstance.get(inst._id.toString()) || [];
      const { totalHours, totalCost } = calculateUsageCost(records, now);
      rawTotalCost += totalCost;

      return {
        instanceId: inst._id,
        name: inst.name,
        size: inst.size,
        status: inst.status,
        hoursRun: totalHours,
        cost: totalCost,
      };
    });

    const totalCost = roundMoney(rawTotalCost);
    const budgetStatus = getBudgetStatus(totalCost, req.user.budget);

    return res.status(200).json({
      success: true,
      data: {
        totalCost,
        activeCount,
        runningCount,
        ...budgetStatus,
        perInstance,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getBillingSummary,
};
