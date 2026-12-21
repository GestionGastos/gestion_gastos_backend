const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  name: { type: String, default: '' },
  amount: { type: Number, required: true, min: 0 },
  service: { type: String, default: '' },
  status: { type: String, enum: ['draft', 'next', 'pending', 'collected'], default: 'pending' },
  dueDate: Date,
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
  collectedAt: Date,
  budgetSync: { type: mongoose.Schema.Types.Mixed, default: null },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true, optimisticConcurrency: true });

module.exports = mongoose.model('CollectionAccount', schema);
