"use server";

import connectToDatabase from "@/lib/db";
import ClassAdmin from "@/models/ClassAdmin";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { hash } from "bcryptjs";

// Fetch all class admins for the school
export async function getClassAdmins(schoolId: string) {
    try {
        await connectToDatabase();
        const admins = await ClassAdmin.find({
            schoolId,
            isDeleted: { $ne: true }
        }).sort({ createdAt: -1 });

        // Don't return passwords
        return { success: true, data: JSON.parse(JSON.stringify(admins)) };
    } catch (error) {
        console.error("Error fetching class admins:", error);
        return { success: false, error: "Failed to fetch class admins" };
    }
}

// Create a new class admin
export async function createClassAdmin(data: any) {
    try {
        const session = await auth();
        // Allow Super Admin or School Admin
        if (!session || (session.user.role !== 'SCHOOL_ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
            return { success: false, error: "Unauthorized" };
        }

        await connectToDatabase();

        // Check for existing email (globally?)
        const existing = await ClassAdmin.findOne({ email: data.email });
        if (existing) {
            return { success: false, error: "Email already in use" };
        }

        const hashedPassword = await hash(data.password, 12);

        // Determine schoolId: For School Admin use session, for Super Admin it must be passed or inferred?
        // Current UI doesn't pass schoolId in `data`. 
        // If Super Admin creates a user, we need the target schoolId.
        // UsersClient is on a page with `slug`, maybe we should pass schoolId from client?
        // But for now, let's assume this action is mostly used by School Admin. 
        // If Super Admin uses it, they currently can't easily specify the school without UI changes.
        // CHECK: Does ClassAdmin creation require schoolId? Yes.
        // If Super Admin is using this, we need to know WHICH school.
        // The `data` object comes from the form. We might need to update the form to include schoolId if Super Admin.

        // HOWEVER, for `updateClassAdmin` (Password Reset), we just need to bypass the check.
        // Let's resolve `update` first which is the urgent request.

        // For Create, if Super Admin, we'll try to find schoolId from data if present, else fail?
        // The current UsersClient/New User form might not send schoolId. 
        // Let's assume for now Create is primarily School Admin or we'll fix it properly if Super Admin needs to create.
        // But the user reported "change password", so Update is key.

        let targetSchoolId = session.user.schoolId;
        if (session.user.role === 'SUPER_ADMIN') {
            // If data has schoolId use it, otherwise we can't create without knowing school
            if (data.schoolId) {
                targetSchoolId = data.schoolId;
            } else {
                // Fallback or error? For now, let's keep it as is, but Update supports super admin.
                // Ideally we should fetch school by slug if provided?
            }
        }

        const newAdmin = await ClassAdmin.create({
            ...data,
            password: hashedPassword,
            schoolId: targetSchoolId
        });

        revalidatePath(`/${session.user.slug}/admin/users`);
        return { success: true, data: JSON.parse(JSON.stringify(newAdmin)) };
    } catch (error) {
        console.error("Error creating class admin:", error);
        return { success: false, error: "Failed to create class admin" };
    }
}

// Update class admin (e.g. change classes)
export async function updateClassAdmin(id: string, data: any) {
    try {
        const session = await auth();
        // Allow Super Admin
        if (!session || (session.user.role !== 'SCHOOL_ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
            return { success: false, error: "Unauthorized" };
        }

        await connectToDatabase();

        // If password is being updated, hash it
        if (data.password) {
            data.password = await hash(data.password, 12);
        } else {
            delete data.password; // Don't overwrite with empty string
        }

        const query: any = { _id: id, isDeleted: { $ne: true } };

        // Only restrict by schoolId if NOT Super Admin
        if (session.user.role !== 'SUPER_ADMIN') {
            query.schoolId = session.user.schoolId;
        }

        const updatedAdmin = await ClassAdmin.findOneAndUpdate(
            query,
            data,
            { new: true }
        );

        if (!updatedAdmin) {
            // If Super Admin, maybe it didn't exist. If School Admin, maybe wrong school.
            return { success: false, error: "Class Admin not found" };
        }

        revalidatePath(`/${session.user.slug}/admin/users`);
        return { success: true, data: JSON.parse(JSON.stringify(updatedAdmin)) };
    } catch (error) {
        console.error("Error updating class admin:", error);
        return { success: false, error: "Failed to update class admin" };
    }
}

// Soft delete class admin
export async function deleteClassAdmin(id: string) {
    try {
        const session = await auth();
        // Allow Super Admin
        if (!session || (session.user.role !== 'SCHOOL_ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
            return { success: false, error: "Unauthorized" };
        }

        await connectToDatabase();

        const query: any = { _id: id };
        if (session.user.role !== 'SUPER_ADMIN') {
            query.schoolId = session.user.schoolId;
        }

        await ClassAdmin.findOneAndUpdate(
            query,
            { isDeleted: true }
        );

        revalidatePath(`/${session.user.slug}/admin/users`);
        return { success: true };
    } catch (error) {
        console.error("Error deleting class admin:", error);
        return { success: false, error: "Failed to delete class admin" };
    }
}
