import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import Result from "@/models/Result";
import School from "@/models/School";

export async function GET() {
    try {
        await connectToDatabase();

        // 1. Set Fee to 500
        await School.updateMany({}, { $set: { resultAccessFee: 500 } });

        // 2. Reset Results to Unpaid (Forcefully)
        const updateRes = await Result.updateMany({}, { $set: { isPaid: false } });

        return NextResponse.json({
            success: true,
            message: `Reset complete. Fee set to 500. Results unlocked (${updateRes.modifiedCount} updated).`,
            debug_count: updateRes.modifiedCount
        });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
