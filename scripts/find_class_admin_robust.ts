
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

// Manual env load
try {
    const envPath = path.resolve(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
        const envConfig = fs.readFileSync(envPath, 'utf8');
        envConfig.split('\n').forEach(line => {
            const parts = line.split('=');
            if (parts.length >= 2) {
                const key = parts.shift()?.trim();
                const value = parts.join('=').trim();
                if (key && value) {
                    process.env[key] = value;
                }
            }
        });
        console.log("Loaded .env.local");
    }
} catch (e) {
    console.error("Error loading .env.local", e);
}

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.error("❌ MONGODB_URI not found");
    process.exit(1);
}

// Define schemas locally to avoid import issues
const SchoolSchema = new mongoose.Schema({ name: String });
const School = mongoose.models.School || mongoose.model('School', SchoolSchema);

const ClassAdminSchema = new mongoose.Schema({
    firstName: String,
    lastName: String,
    email: String,
    schoolId: mongoose.Schema.Types.ObjectId,
    assignedClasses: [String]
});
const ClassAdmin = mongoose.models.ClassAdmin || mongoose.model('ClassAdmin', ClassAdminSchema);

async function main() {
    try {
        console.log("Connecting to Mongo...");
        await mongoose.connect(MONGODB_URI!, {
            serverSelectionTimeoutMS: 30000, // 30s timeout
            socketTimeoutMS: 60000,
        });
        console.log("✅ Connected.");

        const school = await School.findOne({ name: { $regex: /City Child/i } });
        if (!school) {
            console.log("❌ School 'City Child' not found.");
        } else {
            console.log(`✅ Found School: ${school.name} (ID: ${school._id})`);
            const admins = await ClassAdmin.find({ schoolId: school._id });
            if (admins.length === 0) {
                console.log("❌ No Class Admins found.");
            } else {
                console.log("\nFound Class Admins:");
                admins.forEach(a => {
                    console.log(`- ${a.firstName} ${a.lastName}: ${a.email}`);
                    console.log(`  Classes: ${a.assignedClasses.join(', ')}`);
                });
            }
        }
    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

main();
