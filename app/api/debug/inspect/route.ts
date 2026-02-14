import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import Result from "@/models/Result";
import School from "@/models/School";

export async function GET() {
    try {
        await connectToDatabase();

        const schools = await School.find({});
        const results = await Result.find({});

        const report = {
            env: {
                has_mongo: !!process.env.MONGODB_URI,
                has_cloud_name: !!process.env.CLOUDINARY_CLOUD_NAME,
                has_cloud_key: !!process.env.CLOUDINARY_API_KEY,
                has_cloud_secret: !!process.env.CLOUDINARY_API_SECRET,
            },
            schools: schools.map(s => ({ name: s.name, fee: s.resultAccessFee })),
            results_count: results.length,
            sample_result: results[0] ? {
                id: results[0]._id,
                isPaid: results[0].isPaid,
                fileUrl: results[0].fileUrl,
                public_id: results[0].public_id,
            } : null
        };

        return NextResponse.json(report, { status: 200 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
