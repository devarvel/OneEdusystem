"use server";

import connectToDatabase from "@/lib/db";
import School from "@/models/School";

export async function getGrowthStats() {
    try {
        await connectToDatabase();

        // 1. Total Schools
        const totalSchools = await School.countDocuments({});

        // 2. Schools per month (Last 6 months)
        // Aggregation pipeline
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyGrowth = await School.aggregate([
            { $match: { createdAt: { $gte: sixMonthsAgo } } },
            {
                $group: {
                    _id: { $month: "$createdAt" },
                    count: { $sum: 1 },
                    year: { $first: { $year: "$createdAt" } }
                }
            },
            { $sort: { year: 1, _id: 1 } }
        ]);

        return {
            success: true,
            data: {
                totalSchools,
                monthlyGrowth
            }
        };
    } catch (error) {
        return { success: false, error: "Failed to fetch growth stats" };
    }
}
