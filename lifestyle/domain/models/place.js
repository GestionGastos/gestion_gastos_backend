const mongoose = require('mongoose');
const schema = new mongoose.Schema({ name: { type: String, required: true, trim: true }, type: { type: String, enum: ['restaurant', 'cafe', 'bar', 'other'], default: 'restaurant' }, address: String, notes: String, creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true } }, { timestamps: true });
module.exports = mongoose.model('LifestylePlace', schema);
