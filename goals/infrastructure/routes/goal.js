const express = require('express');
const { body, param } = require('express-validator');

const goalController = require('../../application/controllers/goal');
const auth = require('../../../middleware/auth');
const validateRequest = require('../../../middleware/validateRequest');

const router = express.Router();

router.get('/', auth, goalController.getGoals);

router.get('/budget/', auth, goalController.getCurrentBudgetGoals);

router.get('/:id', auth, param('id').isMongoId(), validateRequest, goalController.getGoal);

router.post(
    '/', 
    auth, 
    [
        body('name').trim().notEmpty(),
        body('type').trim().notEmpty(),
        body('subtype').optional().trim(),
        body('value').isNumeric(),
        body('current').optional().isNumeric(),
        body('objective_date').optional().isISO8601(),
        body('month').optional().trim().notEmpty(),
        body('status').trim().notEmpty(),
        body('created_at').isISO8601()
    ],
    validateRequest,
    goalController.createGoal
);

router.put(
    '/:id',
    auth,
    [
        param('id').isMongoId(),
        body('name').trim().notEmpty(),
        body('type').trim().notEmpty(),
        body('subtype').optional().trim(),
        body('value').isNumeric(),
        body('current').optional().isNumeric(),
        body('objective_date').optional().isISO8601(),
        body('month').optional().trim().notEmpty(),
        body('status').trim().notEmpty()
    ],
    validateRequest,
    goalController.updateGoal
);

router.delete('/:id', auth, param('id').isMongoId(), validateRequest, goalController.deleteGoal);
router.get('/:id/contributions', auth, param('id').isMongoId(), validateRequest, goalController.getContributions);
router.post('/:id/contributions', auth, [param('id').isMongoId(), body('budgetId').isMongoId(), body('amount').isFloat({ min: 0.01 })], validateRequest, goalController.createContribution);
router.post('/:id/contributions/:contributionId/refund', auth, [param('id').isMongoId(), param('contributionId').isMongoId()], validateRequest, goalController.refundContribution);

module.exports = router;
