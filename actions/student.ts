"use server";

import connectToDatabase from "@/lib/db";
import Student, { IStudent } from "@/models/Student";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function getStudents(schoolId: string) {
    try {
        await connectToDatabase();
        const session = await auth();

        let query: any = {
            schoolId,
            isDeleted: { $ne: true }
        };

        if (session?.user.role === 'CLASS_ADMIN') {
            const { default: ClassAdmin } = await import("@/models/ClassAdmin");
            const admin = await ClassAdmin.findOne({ email: session.user.email });

            if (admin && admin.assignedClasses && admin.assignedClasses.length > 0) {
                query.currentClass = { $in: admin.assignedClasses };
            } else {
                // Return empty if no classes assigned
                return { success: true, data: [] };
            }
        }

        const students = await Student.find(query).sort({ createdAt: -1 });

        return { success: true, data: JSON.parse(JSON.stringify(students)) };
    } catch (error) {
        console.error("Error fetching students:", error);
        return { success: false, error: "Failed to fetch students" };
    }
}

export async function createStudent(data: Partial<IStudent>) {
    try {
        const session = await auth();
        if (!session) return { success: false, error: "Unauthorized" };

        await connectToDatabase();

        // Check for existing admission number in this school
        const existing = await Student.findOne({
            schoolId: session.user.schoolId,
            admissionNo: data.admissionNo
        } as any);

        if (existing) {
            if (existing.isDeleted) {
                // If soft deleted, remove permanently to allow re-use of admission No
                // This resolves the unique index conflict
                await Student.findByIdAndDelete(existing._id);
            } else {
                return { success: false, error: "Admission number already exists" };
            }
        }

        if (session.user.role === 'CLASS_ADMIN') {
            const { default: ClassAdmin } = await import("@/models/ClassAdmin");
            const admin = await ClassAdmin.findOne({ email: session.user.email });

            if (!admin || !admin.assignedClasses || !admin.assignedClasses.includes(data.currentClass!)) {
                return { success: false, error: "You are not authorized to add students to this class" };
            }
        }

        const { hash } = await import("bcryptjs");

        // Default password logic: Use provided password or fallback to Surname (lower case)
        let finalPassword = data.password;
        if (!finalPassword && data.lastName) {
            finalPassword = data.lastName.toLowerCase();
        }

        if (finalPassword) {
            data.password = await hash(finalPassword, 12);
        }

        const student = await Student.create({
            ...data,
            schoolId: session.user.schoolId as any
        });

        revalidatePath(`/${session.user.slug}/admin/students`);
        return { success: true, data: JSON.parse(JSON.stringify(student)) };
    } catch (error) {
        console.error("Error creating student:", error);
        return { success: false, error: "Failed to create student" };
    }
}

export async function updateStudent(id: string, data: Partial<IStudent>) {
    try {
        const session = await auth();
        if (!session) return { success: false, error: "Unauthorized" };

        await connectToDatabase();

        if (data.password) {
            const { hash } = await import("bcryptjs");
            data.password = await hash(data.password, 12);
        }

        const student = await Student.findOneAndUpdate(
            { _id: id, schoolId: session.user.schoolId } as any,
            data,
            { new: true }
        );

        revalidatePath(`/${session.user.slug}/admin/students`);
        return { success: true, data: JSON.parse(JSON.stringify(student)) };
    } catch (error) {
        console.error("Error updating student:", error);
        return { success: false, error: "Failed to update student" };
    }
}

export async function softDeleteStudent(id: string) {
    try {
        const session = await auth();
        if (!session) return { success: false, error: "Unauthorized" };

        await connectToDatabase();

        // Soft Delete
        await Student.findOneAndUpdate(
            { _id: id, schoolId: session.user.schoolId } as any,
            {
                isDeleted: true,
                // deletedAt: new Date() // Add this to schema if strictly needed, but boolean is fine for MVP
            }
        );

        revalidatePath(`/${session.user.slug}/admin/students`);
        return { success: true };
    } catch (error) {
        console.error("Error deleting student:", error);
        return { success: false, error: "Failed to delete student" };
    }
}
