import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPartner extends Document {
    name: string;
    email: string;
    region: string; // e.g. "Lagos", "North-West"
    status: 'ACTIVE' | 'INACTIVE';
    commissionRate: number; // Percentage
    recruitedSchools: number; // Counter
    createdAt: Date;
    updatedAt: Date;
}

const PartnerSchema = new Schema<IPartner>(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        region: { type: String, required: true },
        status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
        commissionRate: { type: Number, default: 10 },
        recruitedSchools: { type: Number, default: 0 },
    },
    { timestamps: true }
);

const Partner: Model<IPartner> =
    mongoose.models.Partner || mongoose.model<IPartner>("Partner", PartnerSchema);

export default Partner;
