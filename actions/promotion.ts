"use server";

import connectToDatabase from "@/lib/db";
import Student from "@/models/Student";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { CLASS_FLOW } from "@/lib/constants";

export async function getPromotionList(schoolId: string, currentClass: string) {
    try {
        await connectToDatabase();
        const students = await Student.find({
            schoolId,
            currentClass,
            isDeleted: { $ne: true }
        } as any).sort({ lastName: 1 });

        return { success: true, data: JSON.parse(JSON.stringify(students)) };
    } catch (error) {
        return { success: false, error: "Failed to fetch list" };
    }
}

export async function updatePromotionStatus(studentId: string, status: string) {
    try {
        const session = await auth();
        if (!session) return { success: false, error: "Unauthorized" };

        await connectToDatabase();
        await Student.findByIdAndUpdate(studentId, { promotionStatus: status });

        revalidatePath(`/${session.user.slug}/admin/promotions`);
        revalidatePath(`/${session.user.slug}/class-admin/promotion`);
        return { success: true };
    } catch (error) {
        return { success: false, error: "Update failed" };
    }
}

export async function promoteStudents(studentIds: string[], nextClass?: string) {
    try {
        const session = await auth();
        // Only School Admin or authorized
        if (!session) return { success: false, error: "Unauthorized" };

        await connectToDatabase();

        if (nextClass) {
            // Explicit target class (e.g. from Admin Dropdown)
            if (nextClass === 'GRADUATED') {
                await Student.updateMany(
                    { _id: { $in: studentIds } },
                    {
                        currentClass: 'GRADUATED',
                        promotionStatus: 'GRADUATED'
                    }
                );
            } else {
                await Student.updateMany(
                    { _id: { $in: studentIds } },
                    {
                        currentClass: nextClass,
                        promotionStatus: 'READY' // Reset status
                    }
                );
            }
        } else {
            // Auto-Promote Logic (e.g. from Class Admin Bulk Button)
            const students = await Student.find({ _id: { $in: studentIds } });

            // Group operations for efficiency? Or just loop for now.
            for (const student of students) {
                const currentIdx = CLASS_FLOW.indexOf(student.currentClass);
                if (currentIdx > -1) {
                    const isGraduating = currentIdx >= CLASS_FLOW.length - 1;
                    const next = isGraduating ? 'GRADUATED' : CLASS_FLOW[currentIdx + 1];
                    const nextStatus = isGraduating ? 'GRADUATED' : 'READY';

                    await Student.findByIdAndUpdate(student._id, {
                        currentClass: next,
                        promotionStatus: nextStatus
                    });
                }
            }
        }

        revalidatePath(`/${session.user.slug}/admin/promotions`);
        revalidatePath(`/${session.user.slug}/admin/students`);
        revalidatePath(`/${session.user.slug}/class-admin/promotion`);
        return { success: true };
    } catch (error) {
        return { success: false, error: "Promotion failed" };
    }
}
