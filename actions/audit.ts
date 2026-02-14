"use server";

import connectToDatabase from "@/lib/db";
import AuditLog from "@/models/AuditLog";
import { auth } from "@/auth";

export async function getAuditLogs(schoolId: string) {
    try {
        await connectToDatabase();
        const logs = await AuditLog.find({ schoolId })
            .sort({ createdAt: -1 })
            .limit(100); // Limit to last 100 for performance

        return { success: true, data: JSON.parse(JSON.stringify(logs)) };
    } catch (error) {
        return { success: false, error: "Failed to fetch logs" };
    }
}
