"use server";

import School from "@/models/School";
import connectToDatabase from "@/lib/db";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function checkSubscriptionStatus(schoolId: string) {
    try {
        await connectToDatabase();
        const school = await School.findById(schoolId);

        if (!school) {
            return { status: "error", message: "School not found" };
        }

        // Logic to determine if status needs update (e.g. trial expired)
        // This is simple pass-through for now, but could include auto-transition logic
        let status = school.billingStatus;
        const now = new Date();

        if (status === 'TRIAL' && school.trialEndsAt < now) {
            // Auto-transition to GRACE if not already handled by a cron/job
            // For now, we just return the effective status or update it?
            // Optimistic update:
            // school.billingStatus = 'GRACE';
            // await school.save(); 
            // But let's keep it read-only for this check usually, or update if we want lazy updates
        }

        return {
            status: school.billingStatus,
            trialEndsAt: school.trialEndsAt,
            billingMode: school.billingMode,
            isValid: ["ACTIVE", "TRIAL", "GRACE"].includes(school.billingStatus) && status !== "SUSPENDED"
        };
    } catch (error) {
        console.error("Subscription check failed:", error);
        return { status: "error", message: "Failed to check subscription" };
    }
}

export async function updateUnlockFee(schoolId: string, fee: number) {
    try {
        const session = await auth();
        // Allow School Admin of the school OR Super Admin
        const isAuthorized =
            (session?.user?.role === 'SCHOOL_ADMIN' && session?.user?.schoolId === schoolId) ||
            session?.user?.role === 'SUPER_ADMIN';

        if (!isAuthorized) {
            return { message: "Unauthorized", success: false };
        }

        await connectToDatabase();

        // Validation
        if (fee < 1500 || fee > 2000) {
            return {
                message: "Unlock fee must be between ₦1,500 and ₦2,000",
                success: false
            };
        }

        const school = await School.findByIdAndUpdate(
            schoolId,
            { resultAccessFee: fee },
            { new: true }
        );

        if (!school) {
            return { message: "School not found", success: false };
        }

        revalidatePath("/(tenant)/[slug]/admin/settings/billing");
        return { message: "Unlock fee updated successfully", success: true, fee: school.resultAccessFee };

    } catch (error) {
        console.error("Update unlock fee failed:", error);
        return { message: "Failed to update fee", success: false };
    }
}

// Sovereign Admin Actions
export async function updateSchoolSubscription(schoolId: string, data: {
    billingStatus?: 'TRIAL' | 'ACTIVE' | 'GRACE' | 'SUSPENDED';
    trialEndsAt?: Date;
    monthlyFee?: number;
}) {
    try {
        const session = await auth();
        if (session?.user?.role !== 'SUPER_ADMIN') {
            return { message: "Unauthorized", success: false };
        }

        await connectToDatabase();

        const school = await School.findByIdAndUpdate(
            schoolId,
            { ...data },
            { new: true }
        );

        if (!school) return { message: "School not found", success: false };

        revalidatePath("/sovereign/schools");
        return { message: "Subscription updated", success: true };
    } catch (error) {
        console.error("Super Admin update failed:", error);
        return { message: "Failed to update", success: false };
    }
}
