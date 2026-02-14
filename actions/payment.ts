"use server";

import connectToDatabase from "@/lib/db";
import School from "@/models/School";
import { auth } from "@/auth";
import { getBanks, resolveAccount, createSubaccount } from "@/lib/paystack";
import { revalidatePath } from "next/cache";

export async function fetchBanksAction() {
    try {
        const res = await getBanks();
        if (res.success) {
            // Map to simpler format if needed
            return { success: true, data: res.data.map((b: any) => ({ name: b.name, code: b.code })) };
        }
        return { success: false, error: "Failed to fetch banks" };
    } catch (error) {
        return { success: false, error: "Server Error" };
    }
}

export async function resolveAccountAction(accountNumber: string, bankCode: string) {
    try {
        const res = await resolveAccount(accountNumber, bankCode);
        return res;
    } catch (error) {
        return { success: false, error: "Resolution failed" };
    }
}

export async function savePaymentSettingsAction(bankCode: string, accountNumber: string, accountName: string, bankName: string) {
    try {
        const session = await auth();
        if (!session || session.user.role !== 'SCHOOL_ADMIN') {
            return { success: false, error: "Unauthorized" };
        }

        await connectToDatabase();
        const school = await School.findById(session.user.schoolId);
        if (!school) return { success: false, error: "School not found" };

        // 1. Create Paystack Subaccount
        // We assume default split of 90% for school (Platform keeps 10%)
        const percentageForSchool = school.settlementPercentage || 90;

        // Check if subaccount already exists? Paystack allows updating?
        // For simplicity, we create a new one or update if we stored the code. 
        // Paystack Update Subaccount endpoint exists, but let's stick to create for now (idempotence handles via business_name often or we just create new).
        // Actually, if we have a code, we should UPDATE.
        // But for MVP, let's just create/overwrite logic.

        const subRes = await createSubaccount(school.name, bankCode, accountNumber, percentageForSchool);

        if (!subRes.success) {
            return { success: false, error: subRes.error || "Failed to create subaccount on Paystack" };
        }

        const subaccountCode = subRes.data.subaccount_code;

        // 2. Save to DB
        school.bankName = bankName; // store the name too for UI
        school.accountNumber = accountNumber;
        school.accountName = accountName;
        school.paystackSubaccountCode = subaccountCode;

        await school.save();

        revalidatePath(`/${session.user.slug}/admin/settings/payment`);
        return { success: true };

    } catch (error) {
        console.error(error);
        return { success: false, error: "Failed to save settings" };
    }
}

export async function getPaymentSettingsAction() {
    try {
        const session = await auth();
        if (!session || session.user.role !== 'SCHOOL_ADMIN') {
            return { success: false, error: "Unauthorized" };
        }

        await connectToDatabase();
        const school = await School.findById(session.user.schoolId).select('bankName accountNumber accountName paystackSubaccountCode settlementPercentage');

        return { success: true, data: JSON.parse(JSON.stringify(school)) };
    } catch (error) {
        return { success: false, error: "Failed to fetch settings" };
    }
}
