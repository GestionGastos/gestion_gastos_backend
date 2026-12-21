const Goal = require('../../domain/models/goal');
const Contribution = require('../../domain/models/goalContribution');
const Budget = require('../../../budget/domain/models/budgeting');
const atomic = require('../../../shared/infrastructure/database/atomic');
const savingsKey = budget => {
    const basics = budget.basics || {};
    if (Object.prototype.hasOwnProperty.call(basics, 'save')) return 'save';
    if (Object.prototype.hasOwnProperty.call(basics, 'saving')) return 'saving';
    if (Object.prototype.hasOwnProperty.call(basics, 'savings')) return 'savings';
    return 'save';
};

const _es_months = [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre'
];

exports.getGoals = async (req, res, next) => {
    try {
        const goals = await Goal.find({ creator: req.userId });

        res.status(200).json({ message: 'success', goals });
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error', message: err });
    }
};

exports.getCurrentBudgetGoals = async (req, res, next) => {
    try {
        const date = new Date();
        const month = _es_months[date.getMonth()];
        const goals = await Goal.find({
            month,
            creator: req.userId,
            type: { $in: ['budget', 'saving'] }
        });

        res.status(200).json({ message: 'success', goals });
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error', message: err });
    }
};

exports.getGoal = async (req, res, next) => {
    try {
        const goal = await Goal.findOne({ _id: req.params.id, creator: req.userId });

        if (!goal) {
            return res.status(404).json({ error: 'Not Found', message: 'Goal not found' });
        }

        res.status(200).json({ message: 'success', goal });
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error', message: err });
    }
};

exports.createGoal = async (req, res, next) => {
    try {
        const goal = new Goal({ ...req.body, creator: req.userId });
        const result = await goal.save();

        res.status(201).json({ message: 'success', goal: result });
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error', message: err });
    }
};

exports.updateGoal = async (req, res, next) => {
    try {
        const goal = await Goal.findOne({ _id: req.params.id, creator: req.userId });

        if (!goal) {
            return res.status(404).json({ error: 'Not Found', message: 'Goal not found' });
        }

        goal.name = req.body.name;
        goal.type = req.body.type;
        goal.subtype = req.body.subtype;
        goal.status = req.body.status;
        goal.current = req.body.current;
        goal.value = req.body.value;
        goal.objective_date = req.body.objective_date;
        goal.month = req.body.month;

        const result = await goal.save();

        res.status(200).json({ message: 'success', goal: result });
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error', message: err });
    }
};

exports.deleteGoal = async (req, res) => {
    try {
        await atomic(async session => {
            const goal = await Goal.findOne({ _id: req.params.id, creator: req.userId }).session(session);
            if (!goal) { const e = new Error('Goal not found'); e.status = 404; throw e; }
            const contributions = await Contribution.find({ goal: goal._id, creator: req.userId, status: 'active' }).session(session);
            for (const contribution of contributions) {
                const budget = await Budget.findOne({ _id: contribution.budget, creator: req.userId }).session(session);
                if (!budget) { const e = new Error('Original budget not found'); e.status = 409; throw e; }
                budget.basics = { ...(budget.basics || {}) }; const key = savingsKey(budget);
                budget.basics[key] = Number(budget.basics[key] || 0) + contribution.amount;
                await budget.save({ session });
                contribution.status = 'refunded'; await contribution.save({ session });
            }
            await Goal.deleteOne({ _id: goal._id, creator: req.userId }).session(session);
        });
        res.status(200).json({ message: 'success' });
    } catch (err) { res.status(err.status || 500).json({ error: err.status === 409 ? 'Conflict' : 'Internal Server Error', message: err.message }); }
};

exports.getContributions = async (req, res) => {
    try { const goal = await Goal.findOne({ _id: req.params.id, creator: req.userId }); if (!goal) return res.status(404).json({ error: 'Not Found', message: 'Goal not found' }); const contributions = await Contribution.find({ goal: goal._id, creator: req.userId }).populate('budget'); res.json({ message: 'success', contributions }); }
    catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); }
};

exports.createContribution = async (req, res) => {
    const key = req.get('Idempotency-Key') || req.body.idempotencyKey;
    if (!key) return res.status(400).json({ error: 'Bad Request', message: 'Idempotency-Key is required' });
    try {
        const existing = await Contribution.findOne({ creator: req.userId, idempotencyKey: key }).populate('budget');
        if (existing) return res.status(200).json({ message: 'success', contribution: existing, idempotent: true });
        const contribution = await atomic(async session => {
            const goal = await Goal.findOne({ _id: req.params.id, creator: req.userId }).session(session);
            const budget = await Budget.findOne({ _id: req.body.budgetId, creator: req.userId }).session(session);
            if (!goal || !budget) { const e = new Error('Goal or budget not found'); e.status = 404; throw e; }
            if (!(Number(req.body.amount) > 0)) { const e = new Error('Contribution amount must be positive'); e.status = 422; throw e; }
            budget.basics = { ...(budget.basics || {}) }; const key = savingsKey(budget); const savings = Number(budget.basics[key] || 0);
            if (savings < Number(req.body.amount)) { const e = new Error('Insufficient budget balance'); e.status = 422; throw e; }
            budget.basics[key] = savings - Number(req.body.amount); await budget.save({ session });
            goal.current = Number(goal.current || 0) + Number(req.body.amount); await goal.save({ session });
            return (await Contribution.create([{ goal: goal._id, budget: budget._id, amount: Number(req.body.amount), periodMonth: budget.month, periodYear: budget.year, idempotencyKey: key, creator: req.userId }], { session }))[0];
        });
        res.status(201).json({ message: 'success', contribution });
    } catch (err) { if (err.code === 11000) { const existing = await Contribution.findOne({ creator: req.userId, idempotencyKey: key }).populate('budget'); return res.status(200).json({ message: 'success', contribution: existing, idempotent: true }); } res.status(err.status || 500).json({ error: err.status === 422 ? 'Unprocessable Entity' : 'Internal Server Error', message: err.message }); }
};

exports.refundContribution = async (req, res) => {
    try {
        const contribution = await atomic(async session => {
            const item = await Contribution.findOne({ _id: req.params.contributionId, goal: req.params.id, creator: req.userId }).session(session);
            if (!item) { const e = new Error('Contribution not found'); e.status = 404; throw e; }
            if (item.status !== 'active') { const e = new Error('Contribution already refunded'); e.status = 409; throw e; }
            const goal = await Goal.findOne({ _id: item.goal, creator: req.userId }).session(session); const budget = await Budget.findOne({ _id: item.budget, creator: req.userId }).session(session);
            if (!goal || !budget) { const e = new Error('Related goal or budget not found'); e.status = 409; throw e; }
            goal.current = Math.max(0, Number(goal.current || 0) - item.amount); budget.basics = { ...(budget.basics || {}) }; const key = savingsKey(budget); budget.basics[key] = Number(budget.basics[key] || 0) + item.amount;
            await goal.save({ session }); await budget.save({ session }); item.status = 'refunded'; await item.save({ session }); return item;
        });
        res.json({ message: 'success', contribution });
    } catch (err) { res.status(err.status || 500).json({ error: err.status === 409 ? 'Conflict' : 'Internal Server Error', message: err.message }); }
};
