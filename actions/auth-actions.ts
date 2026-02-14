"use server";

import { v4 as uuidv4 } from 'uuid';
import { hash, compare } from 'bcryptjs';
import connectToDatabase from '@/lib/db';
import Admin from '@/models/Admin';
import School from '@/models/School';
import PasswordResetToken from '@/models/PasswordResetToken';
import { sendEmail } from '@/lib/email';
import { redirect } from 'next/navigation';

// 1. Request Reset
// 1. Request Reset
export async function requestPasswordReset(email: string) {
    try {
        console.log(`[Reset] Request started for: ${email}`);
        await connectToDatabase();

        let userType: 'Admin' | 'School' | null = null;
        let user = null;

        // 1. Check Admin (Platform) first
        const admin = await Admin.findOne({ email });
        if (admin) {
            user = admin;
            userType = 'Admin';
            console.log(`[Reset] User found in Admin collection.`);
        } else {
            // 2. Check School
            // Note: School email is non-unique across the whole system technically if we don't enforce it,
            // but usually schools have unique request emails. 
            // In School model: email: { type: String, required: true } (not unique index shown in my read, but likely intended unique per school or globally?)
            // We'll search one. If duplicates exist, it picks first.
            const school = await School.findOne({ email });
            if (school) {
                user = school;
                userType = 'School';
                console.log(`[Reset] User found in School collection.`);
            }
        }

        // BOOTSTRAP: If this request is for the Env Super Admin and they don't exist in DB yet, create them.
        const envSuperEmail = process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAIL || process.env.SUPER_ADMIN_EMAIL;

        // Strict equality check on email
        const isEnvMatch = email === envSuperEmail;

        if (!user && isEnvMatch && process.env.SUPER_ADMIN_PASSWORD) {
            console.log("[Reset] Attempting to bootstrap Super Admin from ENV...");
            try {
                const hashedPassword = await hash(process.env.SUPER_ADMIN_PASSWORD, 10);
                user = await Admin.create({
                    name: 'Sovereign',
                    email: email,
                    password: hashedPassword,
                    role: 'SUPER_ADMIN'
                });
                userType = 'Admin';
                console.log("[Reset] Bootstrapped Super Admin successfully.");
            } catch (e) {
                console.error("[Reset] Failed to bootstrap admin:", e);
            }
        }

        if (!user || !userType) {
            console.log("[Reset] No user found or created. Returning fake success.");
            // Fake success to prevent enumeration
            return { success: true, message: "If an account exists, a reset link has been sent." };
        }

        // Generate Token
        const token = uuidv4();
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

        // Check for existing token and delete
        await PasswordResetToken.deleteMany({ email });

        // Save new token
        await PasswordResetToken.create({
            email,
            token,
            userType,
            expiresAt
        });

        // Send Email
        const resetLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password/${token}`;

        console.log(`[Reset] Sending email to ${email}`);
        const sent = await sendEmail(
            email,
            "Reset Your Password - OneEdu Platform",
            `<p>You requested a password reset for the OneEdu Platform.</p>
             <p>Click the link below to reset your password:</p>
             <a href="${resetLink}">${resetLink}</a>
             <p>This link expires in 15 minutes.</p>`
        );

        if (sent) {
            console.log("[Reset] Email sent successfully (or simulated).");
            return { success: true, message: "Reset link sent to your email." };
        } else {
            console.error("[Reset] Email send failed.");
            return { success: false, message: "Failed to send email." };
        }

    } catch (error) {
        console.error("Request reset failed:", error);
        return { success: false, message: "Something went wrong." };
    }
}

// 2. Reset Password
export async function resetPassword(token: string, newPassword: string) {
    try {
        await connectToDatabase();

        // Find token
        const resetRecord = await PasswordResetToken.findOne({ token });

        if (!resetRecord) {
            return { success: false, message: "Invalid or expired token." };
        }

        if (new Date() > resetRecord.expiresAt) {
            return { success: false, message: "Token has expired." };
        }

        // Hash new password
        const hashedPassword = await hash(newPassword, 10);
        let userUpdated = null;

        if (resetRecord.userType === 'Admin') {
            userUpdated = await Admin.findOneAndUpdate(
                { email: resetRecord.email },
                { password: hashedPassword }
            );
        } else if (resetRecord.userType === 'School') {
            userUpdated = await School.findOneAndUpdate(
                { email: resetRecord.email },
                { password: hashedPassword }
            );
        }

        if (!userUpdated) {
            return { success: false, message: "User not found." };
        }

        // Delete token
        await PasswordResetToken.deleteOne({ _id: resetRecord._id });

        return { success: true, message: "Password updated successfully." };

    } catch (error) {
        console.error("Reset password failed:", error);
        return { success: false, message: "Failed to reset password." };
    }
}
