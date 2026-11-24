const express = require('express');

const healthCheckRouter = require('../shared/infrastructure/routes/healthCheck');
const budgetRouter = require('../budget/infrastructure/routes/budgeting');
const userRouter = require('../user/infrastructure/routes/user');
const adminRouter = require('../admin/infrastructure/routes/admin');
const goalRouter = require('../goals/infrastructure/routes/goal');
const expenseTypeRouter = require('../admin/infrastructure/routes/expenseTypes');
const shoppingRouter = require('../shopping/infrastructure/routes/shopping');
const taskRouter = require('../productivity/infrastructure/routes/kanbanTask');
const restaurantRouter = require('../lifestyle/infrastructure/routes/restaurantPlan');
const accountRouter = require('../billing/infrastructure/routes/collectionAccount');
const fitnessRouter = require('../fitness/infrastructure/routes/fitness');
const invoiceRouter = require('../invoices/infrastructure/routes/invoice');

const router = express.Router();

router.use('/healthcheck', healthCheckRouter);
router.use('/users', userRouter);
router.use('/budget', budgetRouter);
router.use('/admin', adminRouter);
router.use('/goal', goalRouter);
router.use('/expense-type', expenseTypeRouter);
router.use('/shopping', shoppingRouter);
router.use('/tasks', taskRouter);
router.use('/restaurant-plans', restaurantRouter);
router.use('/collection-accounts', accountRouter);
router.use('/fitness', fitnessRouter);
router.use('/invoices', invoiceRouter);

module.exports = router;
