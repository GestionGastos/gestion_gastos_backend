const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const userSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    lastname: {
        type: String,
        required: true
    },
    username: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        select: false
    },
    deleted: {
        type: Boolean,
        required: true
    },
    admin: {
        type: Boolean,
        required: true
    },
    currency: {
        type: String,
        enum: ['COP', 'USD', 'EUR'],
        default: 'COP'
    },
    language: {
        type: String,
        enum: ['ES', 'EN'],
        default: 'ES'
    },
    theme: {
        type: String,
        enum: ['Light', 'Dark'],
        default: 'Light'
    },
    fitnessRestSeconds: {
        type: Number,
        min: 0,
        max: 600,
        default: 60
    }
});

module.exports = mongoose.model('User', userSchema);
