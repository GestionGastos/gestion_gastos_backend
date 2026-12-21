const Budget = require('../../domain/models/budgeting');
const User = require('../../../user/domain/models/user');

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

const englishMonths = ["january","february","march","april","may","june","july","august","september","october","november","december"];
const monthIndexOf = month => {
    const value = String(month).trim().toLowerCase();
    const spanish = _es_months.findIndex(item => item.toLowerCase() === value);
    return spanish >= 0 ? spanish : englishMonths.indexOf(value);
};

exports.getBudget = async (req, res, next) => {
    try {
        const date = new Date();
        const year = date.getFullYear();
        const month = _es_months[date.getMonth()];
        const budget = await Budget.find({ creator: req.userId, year, month });

        res.status(200).json({ message: 'success', budget });
    } catch (err) {
        res.status(err.name === 'VersionError' ? 409 : 500).json({ error: err.name === 'VersionError' ? 'Conflict' : 'Internal Server Error', message: err.message });
    }
};

exports.getBudgets = async (req, res, next) => {
    try {
        const date = new Date();
        const year = date.getFullYear();
        const budgets = await Budget.find({ creator: req.userId, year }).sort({ order: 'asc' });
        const user = await User.findById(req.userId).select('-password');

        res.status(200).json({ message: 'success', budgets, user });
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error', message: err });
    }
};

exports.getBudgetById = async (req, res, next) => {
    try {
        const budget = await Budget.findOne({ _id: req.params.id, creator: req.userId });

        if (!budget) {
            return res.status(404).json({ error: 'Not Found', message: 'Budget not found' });
        }

        res.status(200).json({ message: 'success', budget });
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error', message: err });
    }
};

exports.createBudget = async (req, res, next) => {
    try {
        const monthIndex = monthIndexOf(req.body.month);
        const year = String(req.body.year);
        if (monthIndex < 0 || !/^\d{4}$/.test(year)) {
            return res.status(422).json({ error: 'Invalid budget period', message: 'A valid year and month are required.' });
        }
        const existing = await Budget.find({ creator: req.userId, year });
        if (existing.some(item => monthIndexOf(item.month) === monthIndex)) {
            return res.status(409).json({ error: 'Conflict', message: 'A budget already exists for this period.' });
        }
        const budget = new Budget({ ...req.body, year, month: _es_months[monthIndex], order: String(monthIndex + 1), creator: req.userId });
        const result = await budget.save();

        res.status(201).json({ message: 'success', budget: result });
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error', message: err });
    }
};

exports.updateBudget = async (req, res, next) => {
    try {
        const budget = await Budget.findOne({ _id: req.params.id, creator: req.userId });

        if (!budget) {
            return res.status(404).json({ error: 'Not Found', message: 'Budget not found' });
        }

        if (req.body.__v !== budget.__v) {
            return res.status(409).json({ error: 'Conflict', message: 'Budget changed. Reload before saving.' });
        }

        const year = String(req.body.year ?? budget.year);
        const month = String(req.body.month ?? budget.month).trim();
        const monthIndex = monthIndexOf(month);
        if (!/^\d{4}$/.test(year) || monthIndex < 0) {
            return res.status(422).json({ error: 'Invalid budget period', message: 'A valid year and month are required.' });
        }
        const canonicalMonth = _es_months[monthIndex];
        if (year !== budget.year || canonicalMonth !== budget.month) {
            const others = await Budget.find({ creator: req.userId, year, _id: { $ne: budget._id } });
            const duplicate = others.some(item => monthIndexOf(item.month) === monthIndex);
            if (duplicate) return res.status(409).json({ error: 'Conflict', message: 'A budget already exists for this period.' });
        }
        budget.year = year;
        budget.month = canonicalMonth;
        budget.order = String(monthIndex + 1);

        budget.basics = req.body.basics;
        budget.expenses = req.body.expenses;
        budget.tags = req.body.tags;

        if (req.body.additionals) {
            budget.additionals = req.body.additionals;
        }

        const result = await budget.save();

        res.status(200).json({ message: 'success', budget: result });
    } catch (err) {
        res.status(err.name === 'VersionError' ? 409 : 500).json({ error: err.name === 'VersionError' ? 'Conflict' : 'Internal Server Error', message: err.message });
    }
};
