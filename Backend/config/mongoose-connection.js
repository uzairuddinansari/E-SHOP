const mongoose = require("mongoose");
const dns = require("dns");
// const { default: mongoose } = require("mongoose");
dns.setServers(['8.8.8.8', '1.1.1.1']);
let cached = global.mongooseConn;

if (!cached) {
    cached = global.mongooseConn = {
        conn: null,
        promise: null
    };
}

async function connectDB() {
    if (cached.conn) return cached.conn;

    if (!cached.promise) {
        cached.promise = mongoose.connect(
            `${process.env.MONGODB_URL}/E-SHOP`,
            {
                serverSelectionTimeoutMS: 8000,
                bufferCommands: false
            }
        );
    }

    try {
        cached.conn = await cached.promise;
    } catch (err) {
        console.log("MongoDB Error:", err.message);
        cached.promise = null;
        throw err;
    }

    return cached.conn;
}

module.exports = connectDB;