
import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import Student from "@/models/Student";
import Result from "@/models/Result";
import AdmZip from "adm-zip";
import { auth } from "@/auth";

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
    try {
        const session = await auth();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const formData = await req.formData();
        const file = formData.get("file") as File;
        const term = formData.get("term") as string;
        const currentSession = formData.get("session") as string; // 'session' is reserved keyword variable name collision? No.

        if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

        // Buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const zip = new AdmZip(buffer);
        const zipEntries = zip.getEntries();

        await connectToDatabase();

        let matched = 0;
        let failed = 0;
        let errors: any[] = [];

        // 1. Get All Students for this School to minimize DB calls? 
        // Or query one by one? 
        // Querying one by one is safer for avoiding memory limits if school is huge, 
        // but fetching all admission numbers is faster.
        // Let's fetch all Admission Numbers + IDs for this school.

        const students = await Student.find({ schoolId: session.user.schoolId } as any).select("admissionNo _id");
        const studentMap = new Map();
        students.forEach(s => studentMap.set(s.admissionNo.toLowerCase(), s._id)); // Normalize casing?

        // 2. Process Entries
        for (const entry of zipEntries) {
            if (entry.isDirectory || !entry.entryName.endsWith(".pdf")) continue;

            // Filename: "SMS-2024-001.pdf"
            const filename = entry.entryName.split('/').pop()!; // Remove folders
            const admissionNo = filename.replace(".pdf", "");

            const studentId = studentMap.get(admissionNo.toLowerCase());

            if (studentId) {
                // Match! 
                // In production, upload to Cloudinary/S3 here.
                // For MVP, we pretend we uploaded and got a URL.
                const mockUrl = `https://mock-storage.com/${session.user.schoolId}/${filename}`;

                await Result.create({
                    schoolId: session.user.schoolId,
                    studentId: studentId,
                    title: `${term} Result ${currentSession}`,
                    fileUrl: mockUrl,
                    fileName: filename,
                    session: currentSession,
                    term: term,
                    status: 'DRAFT' // Draft by default
                });

                matched++;
            } else {
                failed++;
                errors.push({ file: filename, error: "Admission No not found" });
            }
        }

        return NextResponse.json({
            success: true,
            total: zipEntries.filter(e => !e.isDirectory && e.entryName.endsWith('.pdf')).length,
            matched,
            failed,
            errors
        });

    } catch (error) {
        console.error("Upload Error", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
