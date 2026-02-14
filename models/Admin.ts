import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAdmin extends Document {
    name: string;
    email: string;
    password?: string; // Hashed. Optional if we want to allow OAuth later, but for now required.
    role: 'SUPER_ADMIN' | 'SUPPORT';
    createdAt: Date;
    updatedAt: Date;
}

const AdminSchema = new Schema<IAdmin>(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true, index: true },
        password: { type: String, required: true, select: false },
        role: {
            type: String,
            enum: ['SUPER_ADMIN', 'SUPPORT'],
            default: 'SUPER_ADMIN'
        },
    },
    { timestamps: true }
);

const Admin: Model<IAdmin> =
    mongoose.models.Admin || mongoose.model<IAdmin>("Admin", AdminSchema);

export default Admin;
