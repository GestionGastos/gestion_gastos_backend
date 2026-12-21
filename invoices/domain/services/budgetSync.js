
const Budget = require('../../../budget/domain/models/budgeting');
const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const englishMonths = ["january","february","march","april","may","june","july","august","september","october","november","december"];
const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
const conflict = message => Object.assign(new Error(message), { status: 409 });
const rounded = value => Math.round((value + Number.EPSILON) * 100) / 100;

async function applyInvoiceBudget(invoice, direction, session) {
  const snapshot = direction < 0 ? invoice.budgetSync : null;
  let budget;
  if (snapshot?.budgetId) {
    budget = await Budget.findOne({ _id: snapshot.budgetId, creator: invoice.creator }).session(session);
  } else {
    const date = new Date(invoice.issueDate);
    if (!Number.isFinite(date.getTime())) throw conflict('Invalid invoice date');
    const candidates = await Budget.find({ creator: invoice.creator, year: String(date.getUTCFullYear()) }).session(session);
    const matches = candidates.filter(row => {
      const month = normalize(row.month);
      return months.indexOf(month) === date.getUTCMonth() || englishMonths.indexOf(month) === date.getUTCMonth() || Number(month) === date.getUTCMonth() + 1;
    });
    if (matches.length !== 1) throw conflict(matches.length ? 'Multiple budgets for invoice period' : 'Budget not found for invoice period');
    budget = matches[0];
  }
  if (!budget) throw conflict('Original budget not found');
  const service = String(invoice.service ?? '').trim();
  const additional = snapshot ? snapshot.additional : normalize(service).startsWith('additional:');
  const name = snapshot ? snapshot.name : (additional ? service.slice('additional:'.length).trim() : service);
  const amount = Number(snapshot?.amount ?? invoice.amount);
  const source = snapshot?.source ?? invoice.balanceSource ?? 'available';
  if (!name || !Number.isFinite(amount) || amount < 0) throw conflict('Invalid invoice amount or category');
  const rowsKey = additional ? 'additionals' : 'expenses';
  const nameKey = additional ? 'name' : 'expense';
  const rows = (budget[rowsKey] ?? []).map(row => ({ ...row }));
  const index = rows.findIndex(row => normalize(row[nameKey]) === normalize(name));
  if (direction < 0 && index < 0) throw conflict('Original expense not found');
  const next = rounded(Number(index < 0 ? 0 : rows[index].amount ?? 0) + direction * amount);
  if (!Number.isFinite(next) || next < 0) throw conflict('Expense balance is insufficient for reversal');
  if (index < 0) rows.push({ [nameKey]: name, amount: String(next) });
  else rows[index].amount = String(next);
  budget[rowsKey] = rows;
  if (source === 'cash') {
    const basics = { ...(budget.basics ?? {}) };
    const cash = rounded(Number(basics.cash ?? 0) - direction * amount);
    if (!Number.isFinite(cash) || cash < 0) throw conflict('Insufficient cash balance');
    basics.cash = String(cash);
    budget.basics = basics;
  }
  await budget.save({ session });
  invoice.budgetSync = direction > 0
    ? { budgetId: budget._id, additional, name, amount, source }
    : null;
  return budget;
}

module.exports = { applyInvoiceBudget };
