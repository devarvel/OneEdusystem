
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

// Use keys found in the check script
const MONGO_URI = process.env.MONGODB_URI || process.env.DATABASE_URL;

if (!MONGO_URI) {
    console.error("MONGODB_URI is missing. Please check .env.local.");
    process.exit(1);
}

const SchoolSchema = new mongoose.Schema({
    password: { type: String, select: false },
    slug: { type: String },
    name: { type: String }
}, { strict: false });

const School = mongoose.models.School || mongoose.model("School", SchoolSchema);

async function resetPasswords() {
    try {
        console.log("Connecting to Database...");
        console.log("URI provided (length):", MONGO_URI.length);

        await mongoose.connect(MONGO_URI);
        console.log("Connected to MongoDB.");

        const schools = await School.find({});
        console.log(`Found ${schools.length} schools.`);

        if (schools.length === 0) {
            console.log("No schools found to update.");
            process.exit(0);
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash("password123", salt);

        console.log("Resetting all passwords to: password123");

        const result = await School.updateMany({}, { password: hashedPassword });

        console.log(`Updated ${result.modifiedCount} schools.`);

        console.log("Done.");
        process.exit(0);
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
}

resetPasswords();
