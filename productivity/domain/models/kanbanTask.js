const mongoose = require('mongoose');
const schema = new mongoose.Schema({
    title: { type: String, required: true, trim: true }, description: String,
    type: { type: String, required: true, trim: true }, assigneeType: { type: String, enum: ['person', 'household'], required: true }, assignee: { type: String, trim: true }, assigneePerson: { type: mongoose.Schema.Types.ObjectId, ref: 'TaskPerson' },
    status: { type: String, enum: ['pending', 'in_progress', 'done'], default: 'pending' }, priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' }, deadline: Date,
    weekStart: { type: Date, required: true }, weekEnd: { type: Date, required: true }, creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
module.exports = mongoose.model('KanbanTask', schema);
