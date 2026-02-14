import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICoupon extends Document {
    code: string;
    description: string;
    discountPercentage: number;
    validUntil: Date;
    active: boolean;
    usageCount: number;
}

const CouponSchema = new Schema<ICoupon>(
    {
        code: { type: String, required: true, unique: true, uppercase: true },
        description: { type: String },
        discountPercentage: { type: Number, required: true },
        validUntil: { type: Date, required: true },
        active: { type: Boolean, default: true },
        usageCount: { type: Number, default: 0 },
    },
    { timestamps: true }
);

const Coupon: Model<ICoupon> =
    mongoose.models.Coupon || mongoose.model<ICoupon>("Coupon", CouponSchema);

export default Coupon;
