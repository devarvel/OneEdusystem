require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');
const { hash } = require('bcryptjs');

const uri = process.env.MONGODB_URI;

if (!uri) {
    console.error("❌ Error: MONGODB_URI is not defined in .env.local");
    process.exit(1);
}

// Minimal Admin Schema
const AdminSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    name: String,
    role: String
});

const Admin = mongoose.models.Admin || mongoose.model("Admin", AdminSchema);

async function resetAdminPassword() {
    try {
        console.log("Connecting to Database...");
        await mongoose.connect(uri);
        console.log("✅ Connected.");

        const email = process.env.SUPER_ADMIN_EMAIL || process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAIL;
        const newPassword = process.argv[2]; // Get password from command line arg

        if (!email) {
            console.error("❌ Error: SUPER_ADMIN_EMAIL not set in .env.local");
            process.exit(1);
        }

        if (!newPassword) {
            console.error("❌ Error: Please provide a new password as an argument.");
            console.log("Usage: node scripts/emergency-reset.js <new_password>");
            process.exit(1);
        }

        console.log(`Resetting password for: ${email}`);

        const hashedPassword = await hash(newPassword, 10);

        // Update or Upsert
        const result = await Admin.findOneAndUpdate(
            { email: email },
            { 
                $set: { 
                    password: hashedPassword,
                    role: 'SUPER_ADMIN',
                    name: 'Sovereign' 
                } 
            },
            { upsert: true, new: true }
        );

        console.log("✅ Password successfully updated!");
        console.log(`Admin ID: ${result._id}`);
        console.log("You can now login with this new password.");

    } catch (error) {
        console.error("❌ Failed:", error);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

resetAdminPassword();
