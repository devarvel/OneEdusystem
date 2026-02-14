
import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import School from "@/models/School";

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
    try {
        const { reference, schoolSlug } = await req.json();

        if (!reference || !schoolSlug) {
            return NextResponse.json(
                { error: "Missing reference or school slug" },
                { status: 400 }
            );
        }

        const secret = process.env.PAYSTACK_SECRET_KEY;
        if (!secret) {
            return NextResponse.json(
                { error: "Server misconfiguration: PAYSTACK_SECRET_KEY missing" },
                { status: 500 }
            );
        }

        // 1. Verify with Paystack
        const verifyRes = await fetch(
            `https://api.paystack.co/transaction/verify/${reference}`,
            {
                headers: {
                    Authorization: `Bearer ${secret}`,
                },
            }
        );

        const verifyData = await verifyRes.json();

        if (!verifyData.status || verifyData.data.status !== "success") {
            return NextResponse.json(
                { error: "Payment verification failed" },
                { status: 400 }
            );
        }

        await connectToDatabase();

        // 2. Find School
        const school = await School.findOne({ slug: schoolSlug });
        if (!school) {
            return NextResponse.json({ error: "School not found" }, { status: 404 });
        }

        // 3. Update School Status
        school.billingStatus = 'ACTIVE';
        school.paymentReference = reference;
        school.isSetupFeePaid = true;
        school.markModified('billingStatus');

        // Calculate Revenue Split
        const { calculateSplit } = await import("@/lib/revenue");
        const Revenue = (await import("@/models/Revenue")).default;

        const amount = verifyData.data.amount; // In Kobo
        const { platformFee, schoolShare } = calculateSplit(amount);

        // Record Revenue
        await Revenue.create({
            schoolId: school._id as any,
            reference: reference,
            amount: amount,
            platformFee,
            schoolShare,
            currency: verifyData.data.currency || 'NGN',
            status: 'SUCCESS'
        });

        await school.save();

        // Audit Log
        const { logAction } = await import("@/lib/audit");
        await logAction({
            userId: school.email as string,
            schoolId: school._id.toString(),
            action: 'PAY_INVOICE',
            details: { reference, amount },
        });

        return NextResponse.json({ success: true, message: "School activated" });
    } catch (error) {
        console.error("Verification Error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
