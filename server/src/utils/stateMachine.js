const TRANSITIONS = Object.freeze({
  pending: {
    start: 'running',
    terminate: 'terminated',
  },
  running: {
    stop: 'stopped',
    terminate: 'terminated',
  },
  stopped: {
    start: 'running',
    terminate: 'terminated',
  },
  terminated: {},
});

const VALID_ACTIONS = Object.freeze(['start', 'stop', 'terminate']);

/**
 * Pure state machine transition for an Instance.
 * Throws a 400 error if the action is unknown or not allowed from currentStatus.
 *
 * @param {string} currentStatus - 'pending' | 'running' | 'stopped' | 'terminated'
 * @param {string} action - 'start' | 'stop' | 'terminate'
 * @returns {string} nextStatus
 */
function getNextStatus(currentStatus, action) {
  if (!VALID_ACTIONS.includes(action)) {
    const err = new Error(`Invalid action "${action}". Allowed actions: ${VALID_ACTIONS.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }

  const allowedMoves = TRANSITIONS[currentStatus];
  if (!allowedMoves) {
    const err = new Error(`Unknown server status "${currentStatus}"`);
    err.statusCode = 400;
    throw err;
  }

  const nextStatus = allowedMoves[action];
  if (!nextStatus) {
    const err = new Error(`Cannot ${action} a server that is ${currentStatus}`);
    err.statusCode = 400;
    throw err;
  }

  return nextStatus;
}

module.exports = {
  TRANSITIONS,
  VALID_ACTIONS,
  getNextStatus,
};
