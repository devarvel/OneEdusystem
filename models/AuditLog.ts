import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAuditLog extends Document {
    schoolId?: mongoose.Schema.Types.ObjectId | string; // Optional (System actions might not have schoolId)
    userId: string; // ID of the actor (Admin/Student/System)
    action: string; // "LOGIN", "UPLOAD_RESULT", "PROMOTE_STUDENTS"
    details?: any; // JSON object with changes
    ipAddress?: string;
    userAgent?: string;

    createdAt: Date;
}

// Capped Collection? Or just standard? Standard for now.
const AuditLogSchema = new Schema<IAuditLog>(
    {
        schoolId: { type: Schema.Types.ObjectId, ref: "School", index: true },
        userId: { type: String, required: true, index: true },
        action: { type: String, required: true },
        details: { type: Schema.Types.Mixed }, // Flexible JSON
        ipAddress: { type: String },
        userAgent: { type: String },
    },
    { timestamps: true } // updatedAt is redundant but fine
);

const AuditLog: Model<IAuditLog> =
    mongoose.models.AuditLog || mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);

export default AuditLog;
