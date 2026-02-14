
import dbConnect from '../lib/db';
import School from '../models/School';
import ClassAdmin from '../models/ClassAdmin';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv'; // Fallback if installed, else manual parse

// Manually load .env.local if dotenv not working or to be sure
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

async function main() {
    // Dynamic imports to ensure env vars are loaded first
    const { default: dbConnect } = await import('../lib/db');
    const { default: School } = await import('../models/School');
    const { default: ClassAdmin } = await import('../models/ClassAdmin');

    await dbConnect();

    // Find school
    const school = await School.findOne({ name: { $regex: /City Child/i } });

    if (!school) {
        console.log("❌ School 'City Child' not found.");
        return;
    }

    console.log(`✅ Found School: ${school.name} (ID: ${school._id})`);

    // Find Class Admins
    const admins = await ClassAdmin.find({ schoolId: school._id });

    if (admins.length === 0) {
        console.log("❌ No Class Admins found for this school.");
    } else {
        console.log("\nFound Class Admins:");
        admins.forEach(a => {
            console.log(`- Name: ${a.firstName} ${a.lastName}`);
            console.log(`- Email: ${a.email}`);
            console.log(`- Classes: ${a.assignedClasses.join(', ')}`);
            console.log('---');
        });
    }
    process.exit(0);
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
