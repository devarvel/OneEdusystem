"use server";

import connectToDatabase from "@/lib/db";
import Result from "@/models/Result";
import School from "@/models/School";

export async function getGlobalAcademicStats() {
    try {
        await connectToDatabase();

        // 1. Total Results Published
        const totalResults = await Result.countDocuments({});

        // 2. Average Performance by Subject (Top 5)
        const subjectPerformance = await Result.aggregate([
            { $match: { totalScore: { $exists: true, $ne: null } } },
            { $group: { _id: "$subject", avgScore: { $avg: "$totalScore" }, count: { $sum: 1 } } },
            { $sort: { avgScore: -1 } }, // Best performing subjects
            { $limit: 5 }
        ]);

        // 3. Performance by Pricing Tier (Correlation?)
        // Fetch schools and map stats? 
        // For MVP, simplified: Get avg score across all.
        const globalAvg = await Result.aggregate([
            { $group: { _id: null, avg: { $avg: "$totalScore" } } }
        ]);

        return {
            success: true,
            data: {
                totalResults,
                subjectPerformance,
                globalAvg: globalAvg[0]?.avg || 0
            }
        };
    } catch (error) {
        return { success: false, error: "Failed to fetch intelligence" };
    }
}
