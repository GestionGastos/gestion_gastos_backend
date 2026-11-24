const mongoose = require('mongoose');
const schema = new mongoose.Schema({ name: { type: String, required: true, trim: true }, relationship: { type: String, trim: true }, phone: String, creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true } }, { timestamps: true });
module.exports = mongoose.model('TaskPerson', schema);
