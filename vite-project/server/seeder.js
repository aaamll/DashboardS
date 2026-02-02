const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Customer = require('./models/Customer');

dotenv.config();

const products = [
    { name: 'Wireless Headphones', category: 'Electronics', price: 149.99, stock: 234, status: 'Active', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300' },
    { name: 'Smart Watch Pro', category: 'Electronics', price: 299.99, stock: 89, status: 'Active', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300' },
    { name: 'Leather Backpack', category: 'Accessories', price: 89.99, stock: 156, status: 'Active', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300' },
    { name: 'Running Shoes', category: 'Footwear', price: 129.99, stock: 12, status: 'Low', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300' },
    { name: 'Minimalist Desk Lamp', category: 'Home', price: 59.99, stock: 0, status: 'Out', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=300' }
];

const customers = [
    { name: 'Olivia Martin', email: 'olivia.martin@email.com', status: 'Active', ordersCount: 12, totalSpent: 4580, avatar: 'https://i.pravatar.cc/150?img=1', lastOrder: new Date() },
    { name: 'Jackson Lee', email: 'jackson.lee@email.com', status: 'Active', ordersCount: 8, totalSpent: 2340, avatar: 'https://i.pravatar.cc/150?img=3', lastOrder: new Date() },
    { name: 'Isabella Nguyen', email: 'isabella.nguyen@email.com', status: 'Inactive', ordersCount: 3, totalSpent: 890, avatar: 'https://i.pravatar.cc/150?img=5', lastOrder: new Date('2024-09-15') }
];

const orders = [
    { orderNumber: '1024', customer: { name: 'Olivia Martin', email: 'olivia.martin@email.com', avatar: 'https://i.pravatar.cc/150?img=1' }, paymentStatus: 'Paid', fulfillmentStatus: 'Unfulfilled', total: 450, date: new Date() },
    { orderNumber: '1023', customer: { name: 'Jackson Lee', email: 'jackson.lee@email.com', avatar: 'https://i.pravatar.cc/150?img=3' }, paymentStatus: 'Pending', fulfillmentStatus: 'Processing', total: 120.50, date: new Date() },
    { orderNumber: '1022', customer: { name: 'Isabella Nguyen', email: 'isabella.nguyen@email.com', avatar: 'https://i.pravatar.cc/150?img=5' }, paymentStatus: 'Paid', fulfillmentStatus: 'Fulfilled', total: 850, date: new Date() }
];

const importData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        await Product.deleteMany();
        await Order.deleteMany();
        await Customer.deleteMany();

        await Product.insertMany(products);
        await Customer.insertMany(customers);
        await Order.insertMany(orders);

        console.log('Data Imported Successfully!');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

importData();
