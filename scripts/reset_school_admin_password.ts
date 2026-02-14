
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { hash } from 'bcryptjs';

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

// Define Schema Locally
const SchoolSchema = new mongoose.Schema({
    name: String,
    email: { type: String, required: true, unique: true },
    password: { type: String, select: false },
    slug: String
});
const School = mongoose.models.School || mongoose.model('School', SchoolSchema);

async function main() {
    const args = process.argv.slice(2);
    if (args.length < 2) {
        console.log("Usage: npx tsx scripts/reset_school_admin_password.ts <email> <new_password>");
        process.exit(1);
    }

    const [email, newPassword] = args;

    try {
        console.log("Connecting to Mongo...");
        await mongoose.connect(MONGODB_URI!, {
            serverSelectionTimeoutMS: 30000,
        });
        console.log("✅ Connected.");

        const school = await School.findOne({ email });

        if (!school) {
            console.log(`❌ School Admin with email '${email}' not found.`);
            process.exit(1);
        }

        console.log(`Found School Admin: ${school.name} (${school.slug})`);

        const hashedPassword = await hash(newPassword, 12);
        school.password = hashedPassword;
        await school.save();

        console.log(`✅ Password updated successfully for ${email}`);

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

main();
