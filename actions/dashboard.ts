"use server";

import connectToDatabase from "@/lib/db";
import Student from "@/models/Student";
import ClassAdmin from "@/models/ClassAdmin";
import School from "@/models/School";
import { auth } from "@/auth";

export async function getSchoolAdminStats(schoolId: string) {
    try {
        await connectToDatabase();

        // Parallel fetching for performance
        const [studentCount, classAdminCount, school] = await Promise.all([
            Student.countDocuments({ schoolId: schoolId as any, isDeleted: { $ne: true } }),
            ClassAdmin.countDocuments({ schoolId: schoolId as any, isDeleted: { $ne: true } }),
            School.findById(schoolId).select("academicYear currentTerm billingStatus")
        ]);

        return {
            success: true,
            data: {
                totalStudents: studentCount,
                totalStaff: classAdminCount,
                activeSession: school?.academicYear || "N/A",
                currentTerm: school?.currentTerm || "N/A",
                billingStatus: school?.billingStatus || "Active"
            }
        };
    } catch (error) {
        console.error("Error fetching school stats:", error);
        return { success: false, error: "Failed to load stats" };
    }
}

export async function getClassAdminStats(email: string) {
    try {
        await connectToDatabase();

        const admin = await ClassAdmin.findOne({ email, isDeleted: { $ne: true } });

        if (!admin) {
            return { success: false, error: "Admin not found" };
        }

        const assignedClasses = admin.assignedClasses || [];

        // Count students in these classes
        const studentCount = await Student.countDocuments({
            schoolId: admin.schoolId as any,
            currentClass: { $in: assignedClasses },
            isDeleted: { $ne: true }
        });

        return {
            success: true,
            data: {
                assignedClassesCount: assignedClasses.length,
                totalStudents: studentCount,
                classes: assignedClasses
            }
        };
    } catch (error) {
        console.error("Error fetching class admin stats:", error);
        return { success: false, error: "Failed to load stats" };
    }
}

export async function getStudentStats(schoolId: string) {
    try {
        await connectToDatabase();
        const school = await School.findById(schoolId).select("academicYear currentTerm");
        return {
            success: true,
            data: {
                academicYear: school?.academicYear || "N/A",
                currentTerm: school?.currentTerm || "N/A"
            }
        };
    } catch (error) {
        return { success: false, error: "Failed to load stats" };
    }
}

