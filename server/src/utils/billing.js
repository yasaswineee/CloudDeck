const MS_PER_HOUR = 1000 * 60 * 60;

/**
 * Round a number to 2 decimal places for currency display.
 */
function roundMoney(amount) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/**
 * Compute running hours and cost for a single UsageRecord.
 * Uses `now` when `stoppedAt` is null (i.e. instance is still running).
 *
 * @param {{ startedAt: Date|string, stoppedAt: Date|string|null, pricePerHour: number }} record
 * @param {Date|string} [now=new Date()]
 * @returns {{ hours: number, cost: number }}
 */
function calculateRecordUsage(record, now = new Date()) {
  const startMs = new Date(record.startedAt).getTime();
  const endMs = record.stoppedAt ? new Date(record.stoppedAt).getTime() : new Date(now).getTime();
  const durationMs = Math.max(0, endMs - startMs);
  const hours = durationMs / MS_PER_HOUR;
  const cost = hours * record.pricePerHour;

  return {
    hours,
    cost,
  };
}

/**
 * Sum usage hours and cost across an array of UsageRecords.
 * Total cost is rounded to 2 decimal places.
 *
 * @param {Array} records
 * @param {Date|string} [now=new Date()]
 * @returns {{ totalHours: number, totalCost: number }}
 */
function calculateUsageCost(records = [], now = new Date()) {
  let totalHours = 0;
  let totalCost = 0;

  for (const record of records) {
    const { hours, cost } = calculateRecordUsage(record, now);
    totalHours += hours;
    totalCost += cost;
  }

  return {
    totalHours: roundMoney(totalHours),
    totalCost: roundMoney(totalCost),
  };
}

module.exports = {
  roundMoney,
  calculateRecordUsage,
  calculateUsageCost,
};
