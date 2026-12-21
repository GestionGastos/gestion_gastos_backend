const express = require('express');
const { body, param } = require('express-validator');
const controller = require('../../application/controllers/collectionAccount');
const auth = require('../../../middleware/auth');
const validate = require('../../../middleware/validateRequest');

const router = express.Router();
const rules = [
  body('name').custom((value, { req }) => req.body.status === 'draft' || (typeof value === 'string' && value.trim().length > 0)),
  body('amount').isFloat({ min: 0 }),
  body('service').custom((value, { req }) => req.body.status === 'draft' || (typeof value === 'string' && value.trim().length > 0)),
  body('status').optional().isIn(['draft', 'next', 'pending', 'collected']),
  body('dueDate').optional({ values: 'null' }).isISO8601(),
  body('details').optional().isObject(),
  body('collectedAt').optional({ values: 'null' }).isISO8601(),
];

router.get('/', auth, controller.list);
router.post('/', auth, rules, validate, controller.create);
router.post('/:id/synchronize-budget', auth, [param('id').isMongoId(), validate], controller.synchronizeBudget);
router.patch('/:id', auth, [param('id').isMongoId(), ...rules, validate], controller.update);

module.exports = router;
