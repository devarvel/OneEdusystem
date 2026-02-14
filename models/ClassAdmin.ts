import mongoose, { Schema, Document, Model } from "mongoose";

export interface IClassAdmin extends Document {
    firstName: string;
    lastName: string;
    email: string;
    password?: string;
    schoolId: mongoose.Types.ObjectId;
    assignedClasses: string[];
    isActive: boolean;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const ClassAdminSchema: Schema<IClassAdmin> = new Schema(
    {
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        email: { type: String, required: true, unique: true }, // Global uniqueness for simple auth
        password: { type: String, select: false },
        schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
        assignedClasses: [{ type: String }],
        isActive: { type: Boolean, default: true },
        isDeleted: { type: Boolean, default: false },
    },
    { timestamps: true }
);

// Prevent re-compilation
const ClassAdmin: Model<IClassAdmin> =
    mongoose.models.ClassAdmin || mongoose.model<IClassAdmin>("ClassAdmin", ClassAdminSchema);

export default ClassAdmin;
