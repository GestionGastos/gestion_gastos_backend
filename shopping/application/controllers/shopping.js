const ShoppingList = require('../../domain/models/shoppingList');
const Category = require('../../domain/models/category');
const Establishment = require('../../domain/models/establishment');
const ExpenseType = require('../../../admin/domain/models/expenseTypes');
const Invoice = require('../../../invoices/domain/models/invoice');
const atomic = require('../../../shared/infrastructure/database/atomic');

const total = (quantity, unitPrice, taxRate) => Number((quantity * unitPrice * (1 + taxRate / 100)).toFixed(2));

exports.getLists = async (req, res) => {
    try { res.status(200).json({ message: 'success', lists: await ShoppingList.find({ creator: req.userId }).populate('items.category expenseType invoice') }); }
    catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); }
};

exports.getList = async (req, res) => {
    try {
        const list = await ShoppingList.findOne({ _id: req.params.id, creator: req.userId }).populate('items.category expenseType invoice');
        if (!list) return res.status(404).json({ error: 'Not Found', message: 'Shopping list not found' });
        res.status(200).json({ message: 'success', list });
    } catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); }
};

exports.createList = async (req, res) => {
    try { if (!await ExpenseType.exists({ _id: req.body.expenseType, status: 'active' })) return res.status(422).json({ error: 'Unprocessable Entity', message: 'Invalid expense type' }); const list = await ShoppingList.create({ name: req.body.name, expenseType: req.body.expenseType, establishment: req.body.establishment, establishmentNit: req.body.establishmentNit, creator: req.userId }); res.status(201).json({ message: 'success', list }); }
    catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); }
};

exports.updateList = async (req, res) => {
    try {
        const current = await ShoppingList.findOne({ _id: req.params.id, creator: req.userId }); if (!current) return res.status(404).json({ error: 'Not Found', message: 'Shopping list not found' }); if (current.status === 'synced') return res.status(409).json({ error: 'Conflict', message: 'Synchronized lists are locked' }); if (req.body.expenseType && !await ExpenseType.exists({ _id: req.body.expenseType, status: 'active' })) return res.status(422).json({ error: 'Unprocessable Entity', message: 'Invalid expense type' });
        const list = await ShoppingList.findOneAndUpdate({ _id: req.params.id, creator: req.userId }, { name: req.body.name, expenseType: req.body.expenseType, establishment: req.body.establishment, establishmentNit: req.body.establishmentNit }, { new: true, runValidators: true });
        if (!list) return res.status(404).json({ error: 'Not Found', message: 'Shopping list not found' });
        res.status(200).json({ message: 'success', list });
    } catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); }
};

exports.deleteList = async (req, res) => {
    try { const list = await ShoppingList.findOne({ _id: req.params.id, creator: req.userId }); if (!list) return res.status(404).json({ error: 'Not Found', message: 'Shopping list not found' }); if (list.status === 'synced') return res.status(409).json({ error: 'Conflict', message: 'Synchronized lists are locked' }); await list.deleteOne(); res.json({ message: 'success' }); }
    catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); }
};

exports.deleteItem = async (req, res) => {
    try { const current = await ShoppingList.findOne({ _id: req.params.id, creator: req.userId }); if (!current) return res.status(404).json({ error: 'Not Found', message: 'Shopping list not found' }); if (current.status === 'synced') return res.status(409).json({ error: 'Conflict', message: 'Synchronized lists are locked' }); const list = await ShoppingList.findOneAndUpdate({ _id: req.params.id, creator: req.userId }, { $pull: { items: { _id: req.params.itemId } } }, { new: true }); res.json({ message: 'success', list }); }
    catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); }
};

exports.getEstablishments = async (req, res) => { try { res.json({ message: 'success', establishments: await Establishment.find({ creator: req.userId }).sort({ name: 1 }) }); } catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); } };
exports.createEstablishment = async (req, res) => { try { res.status(201).json({ message: 'success', establishment: await Establishment.create({ ...req.body, creator: req.userId }) }); } catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); } };
exports.updateEstablishment = async (req, res) => { try { const establishment = await Establishment.findOneAndUpdate({ _id: req.params.id, creator: req.userId }, req.body, { new: true, runValidators: true }); if (!establishment) return res.status(404).json({ error: 'Not Found', message: 'Establishment not found' }); res.json({ message: 'success', establishment }); } catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); } };
exports.deleteEstablishment = async (req, res) => { try { const establishment = await Establishment.findOneAndDelete({ _id: req.params.id, creator: req.userId }); if (!establishment) return res.status(404).json({ error: 'Not Found', message: 'Establishment not found' }); res.json({ message: 'success' }); } catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); } };

exports.addItem = async (req, res) => {
    try {
        if (!await Category.exists({ _id: req.body.category, active: true })) return res.status(422).json({ error: 'Validation Error', message: 'Category not found or inactive' });
        const current = await ShoppingList.findOne({ _id: req.params.id, creator: req.userId }); if (!current) return res.status(404).json({ error: 'Not Found', message: 'Shopping list not found' }); if (current.status === 'synced') return res.status(409).json({ error: 'Conflict', message: 'Synchronized lists are locked' });
        const item = { ...req.body, totalWithTax: total(req.body.quantity, req.body.unitPrice, req.body.taxRate || 0) };
        const list = await ShoppingList.findOneAndUpdate({ _id: req.params.id, creator: req.userId }, { $push: { items: item } }, { new: true, runValidators: true }).populate('items.category');
        res.status(201).json({ message: 'success', list });
    } catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); }
};

exports.updateItem = async (req, res) => {
    try {
        const list = await ShoppingList.findOne({ _id: req.params.id, creator: req.userId });
        if (!list) return res.status(404).json({ error: 'Not Found', message: 'Shopping list not found' });
        if (list.status === 'synced') return res.status(409).json({ error: 'Conflict', message: 'Synchronized lists are locked' });
        const item = list.items.id(req.params.itemId);
        if (!item) return res.status(404).json({ error: 'Not Found', message: 'Shopping item not found' });
        Object.assign(item, req.body);
        item.totalWithTax = total(item.quantity, item.unitPrice, item.taxRate);
        await list.save();
        res.status(200).json({ message: 'success', list });
    } catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); }
};

exports.createCategory = async (req, res) => {
    try { res.status(201).json({ message: 'success', category: await Category.create({ ...req.body, createdBy: req.userId }) }); }
    catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); }
};
exports.getCategories = async (req, res) => {
    try { res.status(200).json({ message: 'success', categories: await Category.find({ active: true }).sort({ name: 1 }) }); }
    catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); }
};
exports.updateCategory = async (req, res) => {
    try { const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); if (!category) return res.status(404).json({ error: 'Not Found', message: 'Category not found' }); res.status(200).json({ message: 'success', category }); }
    catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); }
};

exports.updateStatus = async (req, res) => {
    try { const list = await ShoppingList.findOne({ _id: req.params.id, creator: req.userId }); if (!list) return res.status(404).json({ error: 'Not Found', message: 'Shopping list not found' }); if (list.status === 'synced') return res.status(409).json({ error: 'Conflict', message: 'Synchronized lists are locked' }); if (list.status !== 'pending' || !req.body.establishmentNit) return res.status(422).json({ error: 'Unprocessable Entity', message: 'A pending list requires an establishment NIT to be paid' }); list.status = 'paid'; list.establishmentNit = req.body.establishmentNit; list.paidAt = new Date(); await list.save(); res.json({ message: 'success', list }); } catch (err) { res.status(500).json({ error: 'Internal Server Error', message: err.message }); }
};

exports.synchronize = async (req, res) => {
    try {
        const result = await atomic(async session => {
            const list = await ShoppingList.findOne({ _id: req.params.id, creator: req.userId }).populate('establishment expenseType').session(session);
            if (!list) { const e = new Error('Shopping list not found'); e.status = 404; throw e; }
            if (list.status === 'synced' && list.invoice) return list;
            if (list.status !== 'paid') { const e = new Error('Only paid lists can be synchronized'); e.status = 409; throw e; }
            const amount = Number(list.items.reduce((sum, item) => sum + Number(item.totalWithTax || 0), 0).toFixed(2));
            const [invoice] = await Invoice.create([{ number: `SHOP-${list._id}`, customer: list.establishment?.name || 'Shopping', supplierNit: list.establishmentNit || list.establishment?.nit || '', service: list.expenseType?.name || list.name, amount, issueDate: new Date(), status: 'pending', sourceType: 'shopping_list', sourceId: list._id, creator: req.userId }], { session });
            list.status = 'synced'; list.invoice = invoice._id; list.syncedAt = new Date(); await list.save({ session }); return list;
        });
        res.json({ message: 'success', list: result });
    } catch (err) { res.status(err.status || (err.code === 11000 ? 409 : 500)).json({ error: err.status === 409 ? 'Conflict' : 'Internal Server Error', message: err.message }); }
};
