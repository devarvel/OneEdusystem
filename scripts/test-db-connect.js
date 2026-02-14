require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI;

if (!uri) {
    console.error("Error: MONGODB_URI is not defined in .env.local");
    process.exit(1);
}

console.log("Attempting to connect to MongoDB...");
console.log("URI (masked):", uri.replace(/:([^:@]+)@/, ':****@'));

mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
})
    .then(() => {
        console.log("✅ SUCCESS: Connected to MongoDB!");
        console.log("Connection state:", mongoose.connection.readyState);
        return mongoose.connection.close();
    })
    .then(() => {
        console.log("Connection closed.");
        process.exit(0);
    })
    .catch(err => {
        console.error("❌ CONNECTION FAILED:");
        console.error("Name:", err.name);
        console.error("Message:", err.message);
        if (err.cause) console.error("Cause:", err.cause);
        process.exit(1);
    });
