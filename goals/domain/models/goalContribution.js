const mongoose = require('mongoose');
const schema = new mongoose.Schema({
    goal: { type: mongoose.Schema.Types.ObjectId, ref: 'Goals', required: true },
    budget: { type: mongoose.Schema.Types.ObjectId, ref: 'Budgeting', required: true },
    amount: { type: Number, required: true, min: 0.01 },
    periodMonth: { type: String, required: true },
    periodYear: { type: String, required: true },
    status: { type: String, enum: ['active', 'refunded'], default: 'active' },
    idempotencyKey: { type: String, required: true },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
schema.index({ creator: 1, idempotencyKey: 1 }, { unique: true });
module.exports = mongoose.model('GoalContribution', schema);
