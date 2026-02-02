const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    status: { type: String, enum: ['Active', 'Inactive', 'Pending'], default: 'Active' },
    avatar: { type: String },
    ordersCount: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
    lastOrder: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);
