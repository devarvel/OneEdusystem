import mongoose, { Schema, Document, Model } from "mongoose";

export interface IResult extends Document {
    schoolId: mongoose.Types.ObjectId;
    studentId: mongoose.Types.ObjectId;

    // Granular Data (Optional for PDF-only uploads)
    subject?: string;
    ca1?: number;
    ca2?: number;
    exam?: number;
    totalScore?: number;
    grade?: string;

    // PDF / Legacy Data
    title?: string; // e.g. "First Term Report"

    session: string;
    term: string;

    // Optional PDF (Legacy or Generated)
    fileUrl?: string;
    fileName?: string;
    public_id?: string; // For generating signed URLs
    resourceType?: string;

    status: 'DRAFT' | 'PUBLISHED';
    isPaid: boolean;
    accessToken?: string;
    createdAt: Date;
    updatedAt: Date;
}

const ResultSchema = new Schema<IResult>(
    {
        schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
        studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true, index: true },

        // Granular Data (Optional for PDF-only)
        subject: { type: String },
        ca1: { type: Number, default: 0 },
        ca2: { type: Number, default: 0 },
        exam: { type: Number },
        totalScore: { type: Number },
        grade: { type: String },

        // PDF / Legacy Data
        title: { type: String },

        // Metadata
        session: { type: String, required: true }, // "2024/2025"
        term: { type: String, required: true }, // "1st", "2nd", "3rd"

        // Optional PDF (Legacy or Generated)
        fileUrl: { type: String },
        fileName: { type: String },
        public_id: { type: String },
        resourceType: { type: String, default: 'image' },

        status: {
            type: String,
            enum: ['DRAFT', 'PUBLISHED'],
            default: 'DRAFT'
        },
        isPaid: { type: Boolean, default: false },
        accessToken: { type: String }, // 6-digit PIN
    },
    { timestamps: true }
);

const Result: Model<IResult> =
    mongoose.models.Result || mongoose.model<IResult>("Result", ResultSchema);

export default Result;
