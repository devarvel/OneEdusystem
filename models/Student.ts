import mongoose, { Schema, Document, Model } from "mongoose";

export interface IStudent extends Document {
    schoolId: mongoose.Schema.Types.ObjectId;
    firstName: string;
    lastName: string; // Surname
    otherNames?: string;
    admissionNo: string; // Strictly unique per school

    // Class Info
    currentClass: string; // "JSS1", "JSS2", ...
    classArm?: string; // "A", "B", "Gold"...

    // Promotion (Phase 9)
    promotionStatus: 'READY' | 'REPEAT' | 'GRADUATED' | 'WITHDRAWN';

    // Auth (Phase 5)
    email?: string; // Optional for students? Or parent email?
    password?: string;
    otpSecret?: string;
    lastOtpSent?: Date;

    isDeleted: boolean; // Soft Delete (Phase 11)

    createdAt: Date;
    updatedAt: Date;
}

const StudentSchema = new Schema<IStudent>(
    {
        schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        otherNames: { type: String },
        admissionNo: { type: String, required: true },

        currentClass: { type: String, required: true },
        classArm: { type: String },

        promotionStatus: {
            type: String,
            enum: ['READY', 'REPEAT', 'GRADUATED', 'WITHDRAWN'],
            default: 'READY'
        },

        email: { type: String },
        password: { type: String, select: false }, // Added for secure auth
        otpSecret: { type: String },
        lastOtpSent: { type: Date },

        isDeleted: { type: Boolean, default: false },
    },
    { timestamps: true }
);

// Unique Admission No per School
StudentSchema.index({ schoolId: 1, admissionNo: 1 }, { unique: true });

const Student: Model<IStudent> =
    mongoose.models.Student || mongoose.model<IStudent>("Student", StudentSchema);

export default Student;
