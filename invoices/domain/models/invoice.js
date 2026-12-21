const mongoose = require('mongoose');
const schema = new mongoose.Schema({
    number: { type: String, required: true, trim: true },
    customer: { type: String, required: true, trim: true },
    service: { type: String, required: true, trim: true },
    supplierNit: { type: String, trim: true, default: '' },
    balanceSource: { type: String, enum: ['available', 'cash'], default: 'available' },
    amount: { type: Number, required: true, min: 0 },
    issueDate: { type: Date, required: true },
    dueDate: Date,
    status: { type: String, enum: ['pending', 'paid', 'cancelled'], default: 'pending' },
    sourceType: { type: String, enum: ['manual', 'shopping_list', 'restaurant_plan'], default: 'manual' },
    sourceId: { type: mongoose.Schema.Types.ObjectId, default: null },
    budgetSync: { type: mongoose.Schema.Types.Mixed, default: null },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
schema.index({ creator: 1, number: 1 }, { unique: true });
schema.index({ creator: 1, sourceType: 1, sourceId: 1 }, { unique: true, partialFilterExpression: { sourceType: { $in: ['shopping_list', 'restaurant_plan'] } } });
module.exports = mongoose.model('Invoice', schema);
