const express = require('express');
const { body, param } = require('express-validator');
const protect = require('../middleware/auth');
const { validateRequest, validateBudget } = require('../middleware/validate');
const { INSTANCE_SIZES } = require('../config/pricing');
const {
  launchInstance,
  listInstances,
  getInstanceById,
  startInstance,
  stopInstance,
  terminateInstance,
} = require('../controllers/instanceController');

const router = express.Router();

const validateInstanceId = [
  param('id').isMongoId().withMessage('Invalid instance ID'),
  validateRequest,
];

// All instance routes require a valid Bearer JWT
router.use(protect);

router.post(
  '/',
  [
    body('name')
      .isString()
      .withMessage('Instance name must be a string')
      .trim()
      .isLength({ min: 3, max: 40 })
      .withMessage('Instance name must be between 3 and 40 characters'),
    body('size')
      .isString()
      .withMessage('Instance size must be a string')
      .isIn(INSTANCE_SIZES)
      .withMessage(`Size must be one of: ${INSTANCE_SIZES.join(', ')}`),
  ],
  validateRequest,
  launchInstance
);

router.get('/', listInstances);

router.get('/:id', validateInstanceId, getInstanceById);
router.post('/:id/start', validateInstanceId, startInstance);
router.post('/:id/stop', validateInstanceId, stopInstance);
router.post('/:id/terminate', validateInstanceId, terminateInstance);

module.exports = router;
