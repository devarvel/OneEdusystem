import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import connectToDatabase from "@/lib/db";
import School from "@/models/School";
// import AuditLog from "@/models/AuditLog"; // If exists

// Secret from env
const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY || "";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const signature = req.headers.get("x-paystack-signature");

        if (!signature || !PAYSTACK_SECRET) {
            return NextResponse.json({ error: "Missing signature or secret" }, { status: 400 });
        }

        const hash = crypto.createHmac('sha512', PAYSTACK_SECRET).update(JSON.stringify(body)).digest('hex');
        if (hash !== signature) {
            return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
        }

        const event = body.event;
        const data = body.data;

        await connectToDatabase();

        if (event === "charge.success") {
            const reference = data.reference;
            const schoolSlug = data.metadata?.school_slug; // Assuming we pass this
            // Or use email.

            // 1. Idempotency Check
            // Check if any school already has this reference
            const existingPayment = await School.findOne({ paymentReference: reference });
            if (existingPayment) {
                console.log(`Payment reference ${reference} already processed.`);
                return NextResponse.json({ message: "Already processed" }, { status: 200 });
            }

            // 2. Process Payment
            // Find school by email or metadata
            // For Setup Fee:
            if (data.metadata?.type === 'setup_fee') {
                const school = await School.findOne({ slug: schoolSlug });
                if (school) {
                    school.isSetupFeePaid = true;
                    school.paymentReference = reference;
                    school.billingStatus = 'ACTIVE'; // Move from TRIAL/LOCKED?
                    await school.save();
                }
            }

            // For Result Unlocking
            if (data.metadata?.resultId) {
                try {
                    const Result = (await import("@/models/Result")).default;
                    await Result.findByIdAndUpdate(data.metadata.resultId, { isPaid: true });
                    console.log(`Result ${data.metadata.resultId} unlocked via webhook`);
                } catch (err) {
                    console.error("Result Webhook Error:", err);
                }
            }
        }

        return NextResponse.json({ received: true }, { status: 200 });
    } catch (error) {
        console.error("Webhook Error", error);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}
