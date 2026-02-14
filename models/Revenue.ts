import mongoose, { Schema, Document, Model } from "mongoose";

export interface IRevenue extends Document {
    schoolId: mongoose.Schema.Types.ObjectId;
    reference: string; // Payment Reference
    amount: number; // Total Amount (Kobo)
    platformFee: number; // 10% (Kobo)
    schoolShare: number; // 90% (Kobo)
    currency: string;
    status: 'SUCCESS' | 'PENDING' | 'FAILED';
    paidAt: Date;
    createdAt: Date;
}

const RevenueSchema = new Schema<IRevenue>(
    {
        schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
        reference: { type: String, required: true, unique: true },
        amount: { type: Number, required: true },
        platformFee: { type: Number, required: true },
        schoolShare: { type: Number, required: true },
        currency: { type: String, default: 'NGN' },
        status: { type: String, default: 'SUCCESS' },
        paidAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

const Revenue: Model<IRevenue> =
    mongoose.models.Revenue || mongoose.model<IRevenue>("Revenue", RevenueSchema);

export default Revenue;
