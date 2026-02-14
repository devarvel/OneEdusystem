"use server";

import connectToDatabase from "@/lib/db";
import School from "@/models/School";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function updateSchoolSettings(data: any) {
    try {
        const session = await auth();
        console.log("Settings Action - Session:", JSON.stringify(session, null, 2));

        // Strict Check: Only School Admin (or Super Admin)
        if (!session || (session.user.role !== 'SCHOOL_ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
            console.log("Settings Action - Unauthorized: Role is", session?.user?.role);
            return { success: false, error: "Unauthorized" };
        }

        let targetSchoolId = session.user.schoolId;

        if (session.user.role === 'SUPER_ADMIN') {
            if (!data.schoolId) {
                console.log("Settings Action - Super Admin missing target school ID");
                return { success: false, error: "School ID required for Super Admin" };
            }
            targetSchoolId = data.schoolId;
        }

        await connectToDatabase();
        console.log("Settings Action - Connected to DB");
        console.log("Settings Action - Updating School ID:", targetSchoolId);
        console.log("Settings Action - Payload:", data);

        const updatedSchool = await School.findByIdAndUpdate(targetSchoolId, {
            name: data.name,
            slogan: data.slogan,
            logo: data.logo,
            primaryColor: data.primaryColor,
            secondaryColor: data.secondaryColor,
            resultAccessFee: data.resultAccessFee,
        }, { new: true, runValidators: true }); // Add validators to catch schema issues

        if (!updatedSchool) {
            console.log("Settings Action - School not found or not updated");
            return { success: false, error: "School not found" };
        }

        console.log("Settings Action - Success");

        revalidatePath(`/${session.user.slug}`);
        revalidatePath(`/${session.user.slug}/admin/settings`);

        return { success: true };
    } catch (error: any) {
        console.error("Settings Action - Error:", error);
        return { success: false, error: "Failed to update settings: " + error.message };
    }
}
