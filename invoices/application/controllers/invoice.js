const Invoice = require('../../domain/models/invoice');
const ShoppingList = require('../../../shopping/domain/models/shoppingList');
const RestaurantPlan = require('../../../lifestyle/domain/models/restaurantPlan');
const atomic = require('../../../shared/infrastructure/database/atomic');
const { applyInvoiceBudget } = require('../../domain/services/budgetSync');
const csvEscape = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
exports.list = async (req, res) => { try { res.json({ message: 'success', invoices: await Invoice.find({ creator: req.userId }).sort({ issueDate: -1 }) }); } catch (e) { res.status(500).json({ error: 'Internal Server Error', message: e.message }); } };
exports.get = async (req, res) => { try { const invoice = await Invoice.findOne({ _id: req.params.id, creator: req.userId }); if (!invoice) return res.status(404).json({ error: 'Not Found', message: 'Invoice not found' }); res.json({ message: 'success', invoice }); } catch (e) { res.status(500).json({ error: 'Internal Server Error', message: e.message }); } };
exports.create = async (req, res) => {
    try {
        if (req.body.status !== 'paid') {
            const invoice = await Invoice.create({ ...req.body, budgetSync: null, creator: req.userId });
            return res.status(201).json({ message: 'success', invoice });
        }
        const result = await atomic(async session => {
            const invoice = new Invoice({ ...req.body, budgetSync: null, creator: req.userId });
            const budget = invoice.status === 'paid' ? await applyInvoiceBudget(invoice, 1, session) : undefined;
            await invoice.save({ session });
            return { invoice, budget };
        });
        res.status(201).json({ message: 'success', ...result });
    } catch (e) {
        res.status(e.status || 500).json({ error: 'Invoice creation failed', message: e.message });
    }
};
exports.update = async (req, res) => {
    try {
        if (req.body.status !== 'paid') {
            const fields = ['number', 'customer', 'service', 'supplierNit', 'balanceSource', 'amount', 'issueDate', 'dueDate', 'status'];
            const changes = Object.fromEntries(fields.filter(field => Object.prototype.hasOwnProperty.call(req.body, field)).map(field => [field, req.body[field]]));
            const invoice = await Invoice.findOneAndUpdate(
                { _id: req.params.id, creator: req.userId, status: { $ne: 'paid' } },
                changes,
                { new: true, runValidators: true }
            );
            if (invoice) return res.json({ message: 'success', invoice });
        }
        const result = await atomic(async session => {
            const invoice = await Invoice.findOne({ _id: req.params.id, creator: req.userId }).session(session);
            if (!invoice) throw Object.assign(new Error('Invoice not found'), { status: 404 });
            const fields = ['number', 'customer', 'service', 'supplierNit', 'balanceSource', 'amount', 'issueDate', 'dueDate'];
            if (invoice.status === 'paid' && fields.some(field => Object.prototype.hasOwnProperty.call(req.body, field))) {
                throw Object.assign(new Error('Paid invoice details cannot be changed'), { status: 409 });
            }
            for (const field of fields) {
                if (Object.prototype.hasOwnProperty.call(req.body, field)) invoice.set(field, req.body[field]);
            }
            let budget;
            const nextStatus = req.body.status ?? invoice.status;
            if (nextStatus === 'paid' && invoice.status !== 'paid') {
                budget = await applyInvoiceBudget(invoice, 1, session);
            } else if (invoice.status === 'paid' && nextStatus !== 'paid') {
                budget = await applyInvoiceBudget(invoice, -1, session);
            }
            invoice.status = nextStatus;
            await invoice.save({ session });
            return { invoice, budget };
        });
        res.json({ message: 'success', ...result });
    } catch (e) {
        res.status(e.status || (e.name === 'VersionError' ? 409 : 500)).json({ error: 'Invoice update failed', message: e.message });
    }
};

exports.remove = async (req, res) => {
    try {
        const budget = await atomic(async session => {
            const invoice = await Invoice.findOne({ _id: req.params.id, creator: req.userId }).session(session);
            if (!invoice) throw Object.assign(new Error('Invoice not found'), { status: 404 });
            let updatedBudget;
            if (invoice.status === 'paid') updatedBudget = await applyInvoiceBudget(invoice, -1, session);
            if (invoice.sourceType === 'shopping_list') {
                const list = await ShoppingList.findOne({ _id: invoice.sourceId, creator: req.userId, invoice: invoice._id }).session(session);
                if (!list) throw Object.assign(new Error('Shopping list source not found'), { status: 409 });
                list.status = 'paid';
                list.invoice = null;
                list.syncedAt = null;
                await list.save({ session });
            }
            if (invoice.sourceType === 'restaurant_plan') {
                const plan = await RestaurantPlan.findOne({ _id: invoice.sourceId, creator: req.userId, invoice: invoice._id }).session(session);
                if (!plan) throw Object.assign(new Error('Restaurant plan source not found'), { status: 409 });
                plan.status = 'completed';
                plan.invoice = null;
                await plan.save({ session });
            }
            await Invoice.deleteOne({ _id: invoice._id, creator: req.userId }).session(session);
            return updatedBudget;
        });
        res.json({ message: 'success', budget });
    } catch (e) {
        res.status(e.status || (e.name === 'VersionError' ? 409 : 500)).json({ error: 'Invoice deletion failed', message: e.message });
    }
};
exports.csv = async (req, res) => { try { const invoices = await Invoice.find({ creator: req.userId }).lean(); const headers = ['number', 'customer', 'service', 'amount', 'issueDate', 'dueDate', 'status']; const lines = [headers.join(','), ...invoices.map(i => headers.map(h => csvEscape(i[h] instanceof Date ? i[h].toISOString() : i[h])).join(','))]; res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="facturas.csv"' }); res.send(lines.join('\n')); } catch (e) { res.status(500).json({ error: 'Internal Server Error', message: e.message }); } };
exports.pdf = async (req, res) => {
    try {
        const invoices = await Invoice.find({ creator: req.userId }).lean();
        const nl = '\n';
        const text = ['Facturas FinTrack', '', ...invoices.map(i => `${i.number} | ${i.customer} | ${i.service} | ${i.amount} | ${i.status}`)].join(nl) || 'Sin facturas';
        const escaped = text.replace(/[()\\]/g, '\\$&').replace(/\r?\n/g, ') Tj T* (');
        const stream = `BT /F1 11 Tf 50 780 Td (${escaped}) Tj ET`;
        const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', `<< /Length ${Buffer.byteLength(stream)} >>${nl}stream${nl}${stream}${nl}endstream`];
        let pdf = `%PDF-1.4${nl}`; const offsets = [0];
        objects.forEach((object, index) => { offsets.push(Buffer.byteLength(pdf)); pdf += `${index + 1} 0 obj${nl}${object}${nl}endobj${nl}`; });
        const xref = Buffer.byteLength(pdf); pdf += `xref${nl}0 ${objects.length + 1}${nl}0000000000 65535 f ${nl}${offsets.slice(1).map(offset => `${String(offset).padStart(10, '0')} 00000 n ${nl}`).join('')}trailer${nl}<< /Size ${objects.length + 1} /Root 1 0 R >>${nl}startxref${nl}${xref}${nl}%%EOF`;
        res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="facturas.pdf"' }); res.send(Buffer.from(pdf));
    } catch (e) { res.status(500).json({ error: 'Internal Server Error', message: e.message }); }
};
