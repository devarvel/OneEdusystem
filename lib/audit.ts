
import connectToDatabase from "./db";
import AuditLog from "@/models/AuditLog";

interface LogParams {
    userId: string;
    action: string; // LOGIN, PAY_INVOICE, CREATE_STUDENT
    schoolId?: string;
    details?: any;
    ipAddress?: string;
}

export async function logAction({ userId, action, schoolId, details, ipAddress }: LogParams) {
    try {
        await connectToDatabase();

        await AuditLog.create({
            userId,
            action,
            schoolId: schoolId as any,
            details,
            ipAddress: ipAddress || 'UNKNOWN',
        });

    } catch (error) {
        console.error(`[Audit Log Failed] ${action} by ${userId}`, error);
    }
}
