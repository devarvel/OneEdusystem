import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPasswordResetToken extends Document {
    email: string;
    token: string;
    userType: 'Admin' | 'School';
    expiresAt: Date;
    createdAt: Date;
}

const PasswordResetTokenSchema = new Schema<IPasswordResetToken>(
    {
        email: { type: String, required: true, index: true },
        token: { type: String, required: true, unique: true },
        userType: { 
            type: String, 
            enum: ['Admin', 'School'], 
            required: true 
        },
        expiresAt: { type: Date, required: true },
        createdAt: { type: Date, default: Date.now, expires: 900 } // Auto-delete doc after 15 mins (TTL in MongoDB)
    }
);

const PasswordResetToken: Model<IPasswordResetToken> =
    mongoose.models.PasswordResetToken || mongoose.model<IPasswordResetToken>("PasswordResetToken", PasswordResetTokenSchema);

export default PasswordResetToken;
