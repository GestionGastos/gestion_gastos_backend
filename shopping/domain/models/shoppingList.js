const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'ShoppingCategory', required: true },
    quantity: { type: Number, required: true, min: 0.01 },
    unitPrice: { type: Number, required: true, min: 0 },
    taxRate: { type: Number, required: true, min: 0, max: 100, default: 0 },
    totalWithTax: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['pending', 'purchased'], default: 'pending' }
}, { _id: true });

const shoppingListSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    expenseType: { type: mongoose.Schema.Types.ObjectId, ref: 'ExpenseType' },
    status: { type: String, enum: ['pending', 'paid', 'synced'], default: 'pending' },
    paidAt: Date,
    syncedAt: Date,
    invoice: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', default: null },
    establishment: { type: mongoose.Schema.Types.ObjectId, ref: 'ShoppingEstablishment' },
    establishmentNit: { type: String, trim: true },
    items: { type: [itemSchema], default: [] },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('ShoppingList', shoppingListSchema);
