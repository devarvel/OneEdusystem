"use server";

import connectToDatabase from "@/lib/db";
import School, { ISchool } from "@/models/School";
import { hash } from "bcryptjs";
import { redirect } from "next/navigation";

export async function registerSchool(data: {
    name: string;
    email: string; // Official School Email
    phone: string;
    estimatedStudents: number;
    calendarType: 'TERM' | 'SEMESTER';
    adminName: string;
    adminEmail: string; // Personal/Admin Email (for now using School Email as main login, but we can store this)
    password: string;
    slug: string;
}) {
    console.log("--- registerSchool Action Received Data ---");
    console.log(JSON.stringify(data, null, 2));
    try {
        await connectToDatabase();

        // 1. Check if slug or email exists
        const existing = await School.findOne({ $or: [{ slug: data.slug }, { email: data.email }] });
        if (existing) {
            return { success: false, error: "School with this email or ID already exists." };
        }

        // 2. Calculate Trial/Term End Date (e.g., 4 months from now)
        const termEndDate = new Date();
        termEndDate.setMonth(termEndDate.getMonth() + 4);

        // 3. Hash Password
        const hashedPassword = await hash(data.password, 12);

        // 4. Create School
        // Note: In current architecture, School IS the admin user.
        // We might want to separate this later, but for MVP strict adherence:
        const school = await School.create({
            name: data.name,
            slug: data.slug,
            email: data.email, // This is the login email
            phone: data.phone,
            password: hashedPassword,

            // Billing & Trial Defaults
            billingStatus: 'TRIAL',
            trialStatus: 'ACTIVE',
            termEndDate: termEndDate,
            trialEndsAt: termEndDate, // Fix validation error
            pricingTier: 'T1', // Default, will verify later
            baseAmount: 0,

            // Census
            studentCountAtCensus: 0,

            // Setup Flags
            isSetupFeePaid: false, // They haven't paid setup fee yet (if applicable)
        });

        // 5. Login? Or Redirect to Login? 
        // User flow says "Welcome Gate (Very Important)".
        // We can redirect to /login with a success message or auto-login (requires client handling).
        // Let's return success so client can redirect to /login or the tenant URL.

        return { success: true, slug: school.slug };

    } catch (error: any) {
        console.error("Registration Error:", error);
        return { success: false, error: error.message || "Failed to register school." };
    }
}
