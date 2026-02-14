import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPayment extends Document {
    schoolId: mongoose.Types.ObjectId;
    studentId?: mongoose.Types.ObjectId; // Optional if miscellaneous
    payerName: string;
    amount: number;
    currency: string;
    reference: string; // Trans Ref
    status: 'PENDING' | 'SUCCESS' | 'FAILED';
    category: 'SCHOOL_FEES' | 'UNIFORM' | 'BOOKS' | 'OTHER';
    term: string;
    session: string;
    createdAt: Date;
}

const PaymentSchema: Schema<IPayment> = new Schema(
    {
        schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
        studentId: { type: Schema.Types.ObjectId, ref: "Student" },
        payerName: { type: String, required: true },
        amount: { type: Number, required: true },
        currency: { type: String, default: 'NGN' },
        reference: { type: String, required: true, unique: true },
        status: { type: String, enum: ['PENDING', 'SUCCESS', 'FAILED'], default: 'PENDING' },
        category: { type: String, default: 'SCHOOL_FEES' },
        term: { type: String },
        session: { type: String },
    },
    { timestamps: true }
);

const Payment: Model<IPayment> =
    mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema);

export default Payment;
