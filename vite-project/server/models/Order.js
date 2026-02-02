const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    orderNumber: { type: String, required: true, unique: true },
    customer: {
        name: { type: String, required: true },
        email: { type: String },
        avatar: { type: String }
    },
    paymentStatus: { type: String, enum: ['Paid', 'Pending', 'Failed'], default: 'Pending' },
    fulfillmentStatus: { type: String, enum: ['Unfulfilled', 'Processing', 'Fulfilled', 'Cancelled'], default: 'Unfulfilled' },
    total: { type: Number, required: true },
    date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
