const Account = require('../../domain/models/collectionAccount');
const Budget = require('../../../budget/domain/models/budgeting');
const atomic = require('../../../shared/infrastructure/database/atomic');
const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const englishMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
exports.list = async (req, res) => { try { res.json({ message: 'success', accounts: await Account.find({ creator: req.userId }).sort({ dueDate: 1 }) }); } catch (e) { res.status(500).json({ error: 'Internal Server Error', message: e.message }); } };
exports.create = async (req, res) => { try { res.status(201).json({ message: 'success', account: await Account.create({ ...req.body, creator: req.userId }) }); } catch (e) { res.status(500).json({ error: 'Internal Server Error', message: e.message }); } };
exports.update = async (req, res) => {
  try {
    const account = await Account.findOne({ _id: req.params.id, creator: req.userId });
    if (!account) return res.status(404).json({ error: 'Not Found', message: 'Collection account not found' });
    if (account.budgetSync) return res.status(409).json({ error: 'Conflict', message: 'A synchronized account cannot be changed' });
    const fields = ['name', 'amount', 'service', 'status', 'dueDate', 'details', 'collectedAt'];
    for (const field of fields) if (Object.prototype.hasOwnProperty.call(req.body, field)) account.set(field, req.body[field]);
    await account.save();
    res.json({ message: 'success', account });
  } catch (e) {
    res.status(500).json({ error: 'Internal Server Error', message: e.message });
  }
};

exports.synchronizeBudget = async (req, res) => {
  try {
    const result = await atomic(async session => {
      const account = await Account.findOne({ _id: req.params.id, creator: req.userId }).session(session);
      if (!account) throw Object.assign(new Error('Collection account not found'), { status: 404 });
      if (account.budgetSync) return { account };
      const now = new Date();
      const year = String(now.getFullYear());
      const monthIndex = now.getMonth();
      const candidates = await Budget.find({ creator: req.userId, year }).session(session);
      const matches = candidates.filter(item => [months[monthIndex], englishMonths[monthIndex], String(monthIndex + 1)].some(month => month.toLowerCase() === String(item.month).toLowerCase()));
      if (matches.length > 1) throw Object.assign(new Error('Multiple budgets for this period'), { status: 409 });
      const budget = matches[0] || new Budget({
        creator: req.userId, year, month: months[monthIndex], order: String(monthIndex + 1),
        basics: { salary: '0', save: '0', additionalIncome: '0', cash: '0' },
        expenses: [], additionals: [], tags: [],
      });
      const amount = Number(account.amount);
      if (!Number.isFinite(amount) || amount < 0) throw Object.assign(new Error('Invalid amount'), { status: 422 });
      const field = account.details?.incomeKind === 'salary' || String(account.service).startsWith('salary:') ? 'salary' : 'additionalIncome';
      const basics = { ...(budget.basics || {}) };
      const current = Number(basics[field] || 0);
      if (!Number.isFinite(current)) throw Object.assign(new Error('Invalid income balance'), { status: 409 });
      basics[field] = String(Math.round((current + amount) * 100) / 100);
      budget.basics = basics;
      await budget.save({ session });
      account.status = 'collected';
      account.collectedAt = now;
      account.budgetSync = { budgetId: budget._id, field, amount };
      await account.save({ session });
      return { account, budget };
    });
    res.json({ message: 'success', ...result });
  } catch (e) {
    res.status(e.status || 500).json({ error: 'Budget synchronization failed', message: e.message });
  }
};
