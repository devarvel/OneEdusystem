
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import mongoose from 'mongoose';
// We will dynamically import these to ensure dotenv is loaded first
// import Admin from '../models/Admin';
// import PasswordResetToken from '../models/PasswordResetToken';
// import { requestPasswordReset, resetPassword } from '../actions/auth-actions';
import { compare } from 'bcryptjs';

// Mock Next.js navigation if needed, though we hope it doesn't run on import
// We might need to mock if 'next/navigation' throws on import.
// For now, let's try running.

async function verifyPasswordReset() {
    console.log("Starting Password Reset Verification...");

    // Connect to DB
    if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI is not defined");
    }

    // Dynamic imports
    const { default: Admin } = await import('../models/Admin');
    const { default: PasswordResetToken } = await import('../models/PasswordResetToken');
    const { requestPasswordReset, resetPassword } = await import('../actions/auth-actions');

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to DB");

    const TEST_EMAIL = "verify-reset-test@oneedu.com";
    const INITIAL_PASSWORD = "password123";
    const NEW_PASSWORD = "newpassword456";

    try {
        // 1. Cleanup
        await Admin.deleteOne({ email: TEST_EMAIL });
        await PasswordResetToken.deleteOne({ email: TEST_EMAIL });

        // 2. Create Test Admin using the bootstrap logic or direct create?
        // Let's create directly to ensure we have a known state.
        const { hash } = await import('bcryptjs');
        const hashedPassword = await hash(INITIAL_PASSWORD, 10);

        await Admin.create({
            name: "Test Admin",
            email: TEST_EMAIL,
            password: hashedPassword,
            role: "SUPER_ADMIN"
        });
        console.log("Test Admin Created");

        // 3. Request Reset
        console.log("Requesting Reset...");
        const reqResult = await requestPasswordReset(TEST_EMAIL);
        console.log("Request Result:", reqResult);

        if (!reqResult.success) {
            throw new Error(`Request failed: ${reqResult.message}`);
        }

        // 4. Find Token
        const tokenRecord = await PasswordResetToken.findOne({ email: TEST_EMAIL });
        if (!tokenRecord) {
            throw new Error("Token not found in DB");
        }
        console.log("Token found:", tokenRecord.token);

        // 5. Reset Password
        console.log("Resetting Password...");
        const resetResult = await resetPassword(tokenRecord.token, NEW_PASSWORD);
        console.log("Reset Result:", resetResult);

        if (!resetResult.success) {
            throw new Error(`Reset failed: ${resetResult.message}`);
        }

        // 6. Verify New Password
        const updatedAdmin = await Admin.findOne({ email: TEST_EMAIL }).select('+password');
        if (!updatedAdmin || !updatedAdmin.password) {
            throw new Error("Admin not found or password missing");
        }

        const isMatch = await compare(NEW_PASSWORD, updatedAdmin.password);
        console.log("Password Verified Match:", isMatch);

        if (!isMatch) {
            throw new Error("Password update failed verification");
        }

        console.log("VERIFICATION SUCCESSFUL");

    } catch (error) {
        console.error("VERIFICATION FAILED:", error);
    } finally {
        // Cleanup
        await Admin.deleteOne({ email: TEST_EMAIL });
        await PasswordResetToken.deleteOne({ email: TEST_EMAIL });
        await mongoose.disconnect();
    }
}

verifyPasswordReset();
