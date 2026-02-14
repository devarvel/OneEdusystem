import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISchool extends Document {
    name: string;
    slug: string; // Subdomain: "school".oneedu.com
    email: string; // Contact email
    phone?: string;
    password?: string; // Hashed password (Added for Phase 1 Auth)
    logo?: string;
    primaryColor?: string;
    secondaryColor?: string;
    slogan?: string;

    // Billing & Census (Phase 11 & 12)
    billingStatus: 'TRIAL' | 'ACTIVE' | 'GRACE' | 'SUSPENDED' | 'LOCKED';
    monthlyFee: number;
    billingMode: 'TERM_ONLY';
    currentTermActive: boolean;
    resultAccessFee: number;
    trialStatus: 'ACTIVE' | 'EXPIRED';
    trialEndsAt: Date;
    termEndDate: Date;

    studentCountAtCensus: number;
    academicYear: string;
    currentTerm: string;
    pricingTier: 'T1' | 'T2' | 'T3' | 'T4' | 'T5' | 'T6' | 'CUSTOM';
    baseAmount: number;
    overrideAmount?: number;
    overrideReason?: string;

    isSetupFeePaid: boolean;
    isSetupComplete?: boolean;
    paymentReference?: string;

    paystackSubaccountCode?: string;
    settlementPercentage?: number;
    bankName?: string;
    accountNumber?: string;
    accountName?: string;

    createdAt: Date;
    updatedAt: Date;
}

const SchoolSchema = new Schema<ISchool>(
    {
        name: { type: String, required: true },
        slug: { type: String, required: true, unique: true, index: true },
        email: { type: String, required: true },
        phone: { type: String }, // Phase 15
        password: { type: String, required: true, select: false }, // Select false for security
        logo: { type: String },
        primaryColor: { type: String },
        secondaryColor: { type: String },
        slogan: { type: String },

        billingStatus: {
            type: String,
            enum: ['TRIAL', 'ACTIVE', 'GRACE', 'SUSPENDED', 'LOCKED'],
            default: 'TRIAL'
        },
        trialStatus: {
            type: String,
            enum: ['ACTIVE', 'EXPIRED'],
            default: 'ACTIVE'
        },
        trialEndsAt: { type: Date, required: true },
        termEndDate: { type: Date, required: true },

        monthlyFee: { type: Number, default: 25000 },
        billingMode: { type: String, default: 'TERM_ONLY' },
        currentTermActive: { type: Boolean, default: true },

        resultAccessFee: { type: Number, default: 0 },
        studentCountAtCensus: { type: Number, default: 0 },

        pricingTier: {
            type: String,
            enum: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'CUSTOM'],
            default: 'T1'
        },
        academicYear: { type: String, default: '2024/2025' }, // Mock default for now
        currentTerm: { type: String, enum: ['1', '2', '3'], default: '1' },

        baseAmount: { type: Number, default: 0 },
        overrideAmount: { type: Number },
        overrideReason: { type: String },

        isSetupFeePaid: { type: Boolean, default: false },
        isSetupComplete: { type: Boolean, default: false, required: false }, // Phase 15 Onboarding
        paymentReference: { type: String },

        // Paystack Subaccount Details (Split Payment)
        paystackSubaccountCode: { type: String },
        settlementPercentage: { type: Number, default: 90 }, // School gets 90% by default
        bankName: { type: String },
        accountNumber: { type: String },
        accountName: { type: String },
    },
    { timestamps: true }
);

const School: Model<ISchool> =
    mongoose.models.School || mongoose.model<ISchool>("School", SchoolSchema);

export default School;
