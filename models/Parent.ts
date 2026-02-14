import mongoose, { Schema, Document, Model } from "mongoose";

export interface IParent extends Document {
    schoolId: mongoose.Types.ObjectId;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password?: string;
    students: mongoose.Types.ObjectId[]; // Linked Students
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const ParentSchema: Schema<IParent> = new Schema(
    {
        schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        email: { type: String, required: true }, // Not unique globally, but unique per school? No, email should be unique globally usually for login.
        phone: { type: String, required: true },
        password: { type: String, select: false },
        students: [{ type: Schema.Types.ObjectId, ref: "Student" }],
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

// Compound index for uniqueness if we want parents to be school-specific (which is safer for multi-tenant)
ParentSchema.index({ schoolId: 1, email: 1 }, { unique: true });

const Parent: Model<IParent> =
    mongoose.models.Parent || mongoose.model<IParent>("Parent", ParentSchema);

export default Parent;
