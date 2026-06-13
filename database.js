require('dotenv').config();
const mongoose = require('mongoose');

const connectDatabase = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI;
        console.log("Connecting via Direct Shard Routing...");

        // Yeh configuration network blocking aur querySrv errors ko direct bypass karti hai
        await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 15000,
            socketTimeoutMS: 45000,
            family: 4 // Windows ko strictly IPv4 par chalne par majboor karega
        });

        console.log("✅ MongoDB Connected Successfully!");
    } catch (error) {
        console.error("❌ FULL ERROR:");
        console.error(error);
    }
};

module.exports = { connectDatabase };