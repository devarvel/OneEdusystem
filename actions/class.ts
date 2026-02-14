"use server";

import connectToDatabase from "@/lib/db";
import Student from "@/models/Student";
import { auth } from "@/auth";
import { CLASS_FLOW } from "@/lib/constants";

export async function getClassStats(schoolId: string) {
    try {
        await connectToDatabase();
        const session = await auth();

        // Scope check: Class Admins should technically only see their classes, 
        // but for a general "Classes" overview, showing all classes (maybe with 0 access) or just stats is fine.
        // For strictness, we could filter. Let's filter if Class Admin.

        // Construct Aggregation Match
        let aggMatch: any = {
            schoolId: (await import("mongoose")).Types.ObjectId.createFromHexString(schoolId),
            isDeleted: { $ne: true }
        };

        if (session?.user.role === 'CLASS_ADMIN') {
            const { default: ClassAdmin } = await import("@/models/ClassAdmin");
            const admin = await ClassAdmin.findOne({ email: session.user.email });
            if (admin && admin.assignedClasses && admin.assignedClasses.length > 0) {
                aggMatch.currentClass = { $in: admin.assignedClasses };
            } else {
                return { success: true, data: [] };
            }
        }

        // Aggregate: Group by Class AND Arm
        const stats = await Student.aggregate([
            {
                $match: aggMatch
            },
            {
                $group: {
                    _id: { class: "$currentClass", arm: "$classArm" },
                    count: { $sum: 1 },
                    boys: { $sum: { $cond: [{ $eq: ["$gender", "Male"] }, 1, 0] } }, // Assuming gender exists, if not, remove.
                    girls: { $sum: { $cond: [{ $eq: ["$gender", "Female"] }, 1, 0] } }
                }
            },
            {
                $sort: { "_id.class": 1, "_id.arm": 1 }
            }
        ]);

        // Format for UI
        // We want a list of classes, and for each class, a list of arms with stats.
        const formatted = CLASS_FLOW.map(cls => {
            const classParams = stats.filter(s => s._id.class === cls);
            const total = classParams.reduce((acc, curr) => acc + curr.count, 0);

            // Get unique arms
            const arms = classParams.map(s => ({
                name: s._id.arm || 'General',
                count: s.count
            }));

            // Normalize if no arms found but students exist (all global)
            if (arms.length === 0 && total > 0) {
                arms.push({ name: 'General', count: total });
            }

            return {
                name: cls,
                totalStudents: total,
                arms: arms
            };
        });

        // Filter for Class Admin: Only show classes they have access to?
        // Or show 0 for others? Let's filter to keep UI clean.
        if (session?.user.role === 'CLASS_ADMIN') {
            const { default: ClassAdmin } = await import("@/models/ClassAdmin");
            const admin = await ClassAdmin.findOne({ email: session.user.email });
            const allowed = admin?.assignedClasses || [];
            return { success: true, data: formatted.filter(f => allowed.includes(f.name)) };
        }

        return { success: true, data: formatted };

    } catch (error) {
        console.error("Error fetching class stats:", error);
        // Fallback for demo/empty state
        return { success: true, data: CLASS_FLOW.map(c => ({ name: c, totalStudents: 0, arms: [] })) };
    }
}
