
const fs = require('fs');
const path = require('path');
const { connect, connection, set } = require('mongoose');

// Load Env Manually
try {
    const envPath = path.resolve(__dirname, '../.env.local');
    const envFile = fs.readFileSync(envPath, 'utf8');
    envFile.split('\n').forEach(line => {
        const [key, value] = line.split('=');
        if (key && value) {
            process.env[key.trim()] = value.trim();
        }
    });
} catch (e) {
    console.log("No .env.local found or error reading it");
}

async function debugResults() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing");
        }

        console.log("Connecting...");
        set('strictQuery', false);

        // Simple URI cleaning
        const uri = process.env.MONGODB_URI.trim();
        await connect(uri);
        console.log("Connected to MongoDB!");

        const Result = require('../models/Result').default || require('../models/Result');
        const School = require('../models/School').default || require('../models/School');

        // 1. Set Fee to 500
        console.log("\nSetting School.resultAccessFee to 500...");
        const schoolRes = await School.updateMany({}, { $set: { resultAccessFee: 500 } });
        console.log(`Updated Schools: ${schoolRes.modifiedCount}`);

        // 2. Reset Results to Unpaid
        console.log("\nResetting all results to isPaid: false...");
        const updateRes = await Result.updateMany({}, { $set: { isPaid: false } });
        console.log(`Updated Results: ${updateRes.modifiedCount}`);

    } catch (e) {
        console.error("Script Error:", e);
    } finally {
        await connection.close();
        process.exit();
    }
}

debugResults();
