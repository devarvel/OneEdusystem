"use server";

import crypto from "crypto";

import connectToDatabase from "@/lib/db";
import Result from "@/models/Result";
import Student from "@/models/Student";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import ClassAdmin from "@/models/ClassAdmin";
import School from "@/models/School";
import cloudinary from "@/lib/cloudinary";
import { CLASS_FLOW } from "@/lib/constants";
import { initializeTransaction, verifyTransaction } from "@/lib/paystack";

export async function getAllowedClasses() {
    try {
        const session = await auth();
        if (!session) return { success: false, data: [] };

        const { role, email } = session.user;

        if (role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN') {
            return { success: true, data: CLASS_FLOW };
        }

        if (role === 'CLASS_ADMIN') {
            await connectToDatabase();
            const admin = await ClassAdmin.findOne({ email });
            if (!admin) return { success: false, data: [] };

            // Filter to ensure only valid classes from flow are returned
            const allowed = admin.assignedClasses.filter((c: string) => CLASS_FLOW.includes(c));
            return { success: true, data: allowed };
        }

        return { success: false, data: [] };
    } catch (error) {
        return { success: false, data: [] };
    }
}

export async function getBroadsheet(schoolId: string, className: string, sessionStr: string, term: string) {
    try {
        const session = await auth();
        if (!session) return { success: false, error: "Unauthorized" };

        await connectToDatabase();

        // Check Class Admin Permission
        if (session.user.role === 'CLASS_ADMIN') {
            const admin = await ClassAdmin.findOne({ email: session.user.email });
            if (!admin || !admin.assignedClasses.includes(className)) {
                return { success: false, error: "Unauthorized: You are not assigned to this class." };
            }
        }

        // 1. Get all students in this class
        const students = await Student.find({ schoolId, currentClass: className, isDeleted: { $ne: true } } as any)
            .sort({ lastName: 1 });

        // 2. Get all results for these students in this session/term
        const studentIds = students.map(s => s._id);
        const results = await Result.find({
            schoolId,
            studentId: { $in: studentIds },
            session: sessionStr,
            term: term
        });

        const broadsheet = students.map(student => {
            const studentResults = results.filter(r => r.studentId.toString() === student._id.toString());
            const subjects = studentResults.reduce((acc, curr) => {
                const subjectName = curr.subject || "Unknown";
                acc[subjectName.toLowerCase()] = {
                    ca1: curr.ca1,
                    ca2: curr.ca2,
                    exam: curr.exam,
                    total: curr.totalScore,
                    grade: curr.grade
                };
                return acc;
            }, {} as any);

            return {
                student: {
                    id: student._id,
                    name: `${student.lastName} ${student.firstName}`,
                    admissionNo: student.admissionNo
                },
                results: subjects
            };
        });

        return { success: true, data: JSON.parse(JSON.stringify(broadsheet)) };
    } catch (error) {
        console.error(error);
        return { success: false, error: "Failed to fetch broadsheet" };
    }
}

export async function getResultSubjects(schoolId: string) {
    try {
        await connectToDatabase();
        const subjects = await Result.distinct("subject", { schoolId });
        return { success: true, data: subjects };
    } catch (error) {
        return { success: false, data: [] };
    }
}

export async function getResultsForStudent(studentId: string) {
    try {
        await connectToDatabase();
        const results = await Result.find({
            studentId,
            fileUrl: { $exists: true, $ne: null }
        }).sort({ createdAt: -1 });

        const mapped = results.map(r => ({
            ...r.toObject(),
            classSession: r.session
        }));

        mapped.forEach((r: any) => console.log(`[GetResults] ID: ${r._id} | Paid: ${r.isPaid}`));

        return { success: true, data: JSON.parse(JSON.stringify(mapped)) };
    } catch (error) {
        return { success: false, error: "Failed to fetch results" };
    }
}

export async function getSignedResultUrl(resultId: string) {
    try {
        const session = await auth();
        if (!session) return { success: false, error: "Unauthorized" };

        if (!process.env.CLOUDINARY_API_SECRET) {
            console.error("Missing CLOUDINARY_API_SECRET");
            return { success: false, error: "Server Configuration Error: Missing Secret" };
        }

        // Implicitly configure cloudinary just in case
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET,
            secure: true
        });

        await connectToDatabase();

        const result = await Result.findById(resultId);
        if (!result) return { success: false, error: "Result not found" };

        const isOwner = result.studentId.toString() === session.user.id;
        const isAdmin = ['SCHOOL_ADMIN', 'SUPER_ADMIN', 'CLASS_ADMIN'].includes(session.user.role);

        if (!isOwner && !isAdmin) {
            return { success: false, error: "Unauthorized access to this result" };
        }

        if (!result.isPaid && !isAdmin) {
            return { success: false, error: "Payment required to access this result" };
        }

        let public_id = result.public_id;

        // Fallback: Extract public_id from fileUrl if missing
        if (!public_id && result.fileUrl) {
            // Regex to match typical Cloudinary URL structure:
            // .../upload/v12345/folder/id.pdf or .../upload/folder/id.pdf
            const regex = /\/upload\/(?:v\d+\/)?(.+)\.[^.]+$/;
            const match = result.fileUrl.match(regex);
            if (match && match[1]) {
                public_id = match[1];
            }
        }

        if (!public_id) {
            return { success: false, error: "Cannot generate secure link for this file" };
        }

        const timestamp = Math.round((new Date).getTime() / 1000);

        // Extract format and version
        let format = "pdf";
        let version: string | undefined = undefined;

        if (result.fileUrl) {
            // Extract extension
            const ext = result.fileUrl.split('.').pop();
            if (ext && ext.length < 5) format = ext;

            // Extract version (e.g. /v1234567890/)
            const versionMatch = result.fileUrl.match(/\/v(\d+)\//);
            if (versionMatch && versionMatch[1]) {
                version = versionMatch[1];
            }
        }

        const url = cloudinary.url(public_id, {
            secure: true,
            sign_url: true,
            resource_type: result.resourceType || 'image',
            format: format,
            version: version, // Add version
            type: 'upload',
            expires_at: timestamp + 3600 // 1 hour
        });

        return { success: true, url };
    } catch (error) {
        console.error("Sign URL Error:", error);
        return { success: false, error: "Failed to generate secure link" };
    }
}

export async function initializeResultPayment(resultId: string) {
    try {
        const session = await auth();
        if (!session || !session.user.email) return { success: false, error: "Unauthorized" };

        await connectToDatabase();
        const result = await Result.findById(resultId);
        if (!result) return { success: false, error: "Result not found" };

        const school = await School.findById(result.schoolId);
        const amount = school?.resultAccessFee || 0;

        console.log(`[InitPayment] School: ${school?.name} (${school?._id}) | Fee: ${amount} | Result: ${resultId}`);

        if (amount === 0) {
            console.log("[InitPayment] Fee is 0. Unlocking for free.");
            // Free? Just unlock
            result.isPaid = true;
            await result.save();
            revalidatePath(`/${session.user.slug}/student/results`);
            return { success: true, free: true };
        }

        // Initialize Paystack
        const callbackUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/${session.user.slug}/student/results/verify`;

        // Split Payment Logic
        const subaccount = school?.paystackSubaccountCode || undefined;
        // If subaccount exists, we might want to specify transaction_charge or bearer.
        // Default: bearer='subaccount' is set in lib if subaccount is present.

        const res = await initializeTransaction(
            session.user.email,
            amount,
            callbackUrl,
            {
                resultId: result._id,
                schoolId: result.schoolId,
                studentId: session.user.id
            },
            subaccount
        );

        if (res.success) {
            console.log("[InitPayment] Success. URL:", res.data.authorization_url);
            return { success: true, url: res.data.authorization_url, reference: res.data.reference };
        } else {
            console.error("[InitPayment] Paystack Failed:", res.error);
            return { success: false, error: res.error || "Payment initialization failed" };
        }

    } catch (error) {
        console.error("Init Payment Error:", error);
        return { success: false, error: "Internal Server Error" };
    }
}

export async function verifyResultPayment(reference: string) {
    try {
        const session = await auth();
        if (!session) return { success: false, error: "Unauthorized" };

        const res = await verifyTransaction(reference);

        if (res.success) {
            const { metadata } = res.data;
            if (metadata && metadata.resultId) {
                await connectToDatabase();
                await Result.findByIdAndUpdate(metadata.resultId, { isPaid: true });
                revalidatePath(`/${session.user.slug}/student/results`);
                return { success: true };
            }
        }

        return { success: false, error: "Verification failed" };
    } catch (error) {
        console.error("Verify Payment Error:", error);
        return { success: false, error: "Verification failed" };
    }
}

export async function manualUnlockResult(resultId: string, token: string) {
    try {
        const session = await auth();
        if (!session) return { success: false, error: "Unauthorized" };

        await connectToDatabase();
        const result = await Result.findById(resultId);

        if (!result) return { success: false, error: "Result not found" };

        if (result.isPaid) return { success: true }; // Already paid

        if (result.accessToken === token) {
            result.isPaid = true;
            await result.save();
            revalidatePath(`/${session.user.slug}/student/results`);
            return { success: true };
        } else {
            return { success: false, error: "Invalid Access Token" };
        }

    } catch (error) {
        console.error("Manual Unlock Error:", error);
        return { success: false, error: "Failed to unlock result" };
    }
}

export async function deleteResult(resultId: string) {
    try {
        const session = await auth();
        if (!session) return { success: false, error: "Unauthorized" };

        // Admin check
        if (!['SUPER_ADMIN', 'SCHOOL_ADMIN', 'CLASS_ADMIN'].includes(session.user.role)) {
            return { success: false, error: "Unauthorized" };
        }

        await connectToDatabase();
        const result = await Result.findById(resultId);

        if (!result) return { success: false, error: "Result not found" };

        // If Class Admin, verify assignment
        if (session.user.role === 'CLASS_ADMIN') {
            const admin = await ClassAdmin.findOne({ email: session.user.email });
            const student = await Student.findById(result.studentId);
            if (!admin || !student || !admin.assignedClasses.includes(student.currentClass)) {
                return { success: false, error: "Unauthorized" };
            }
        }

        // Ideally delete from Cloudinary too, but for now just DB
        await Result.findByIdAndDelete(resultId);

        revalidatePath(`/${session.user.slug}/admin/results`);
        return { success: true };
    } catch (error) {
        console.error("Delete Result Error:", error);
        return { success: false, error: "Failed to delete result" };
    }
}

export async function getAdminResultFiles(schoolId: string, className: string, sessionStr: string, term: string) {
    try {
        const session = await auth();
        if (!session) return { success: false, error: "Unauthorized" };

        // Admin check
        if (!['SUPER_ADMIN', 'SCHOOL_ADMIN', 'CLASS_ADMIN'].includes(session.user.role)) {
            return { success: false, error: "Unauthorized" };
        }

        await connectToDatabase();

        // If Class Admin, verify
        if (session.user.role === 'CLASS_ADMIN') {
            const admin = await ClassAdmin.findOne({ email: session.user.email });
            if (!admin || !admin.assignedClasses.includes(className)) {
                return { success: false, error: "Unauthorized for this class" };
            }
        }

        // Find students in class first to filter results efficiently? 
        // Or just query results and populate student?
        // Let's find students first to ensure class match (Result doesn't store class directly, assumes from Student relation usually, but let's trust the input params + filtering)

        const students = await Student.find({ schoolId: schoolId as any, currentClass: className }).select('_id firstName lastName admissionNo');
        const studentIds = students.map(s => s._id);

        const results = await Result.find({
            schoolId: schoolId as any,
            studentId: { $in: studentIds },
            session: sessionStr,
            term: term,
            fileUrl: { $exists: true } // Only files
        }).populate('studentId', 'firstName lastName admissionNo').sort({ createdAt: -1 });

        return { success: true, data: JSON.parse(JSON.stringify(results)) };

    } catch (error) {
        console.error("Get Admin Files Error:", error);
        return { success: false, error: "Failed to fetch files" };
    }
}

export async function uploadResult(formData: FormData) {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    const schoolId = session.user.schoolId;
    const file = formData.get("file") as File;
    const studentId = formData.get("studentId") as string;
    const sessionStr = formData.get("session") as string;
    const term = formData.get("term") as string;
    const title = formData.get("title") as string;

    if (!file || file.size === 0) {
        return { success: false, error: "No file uploaded" };
    }

    const MAX_SIZE = 5 * 1024 * 1024; // 5MB
    if (file.size > MAX_SIZE) {
        return { success: false, error: "File size exceeds 5MB limit" };
    }

    const ALLOWED_TYPES = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];
    if (!ALLOWED_TYPES.includes(file.type)) {
        return { success: false, error: "Only PDF or Word documents are allowed" };
    }

    try {
        await connectToDatabase();

        if (session.user.role === 'CLASS_ADMIN') {
            const admin = await ClassAdmin.findOne({ email: session.user.email });
            const student = await Student.findById(studentId);

            if (!admin || !student) {
                return { success: false, error: "Validation failed" };
            }

            if (!admin.assignedClasses.includes(student.currentClass)) {
                return { success: false, error: "Unauthorized: You cannot upload results for this student's class." };
            }
        }

        // Duplicate check
        const existing = await Result.findOne({
            studentId,
            session: sessionStr,
            term,
            fileUrl: { $exists: true } // Check specifically for PDF uploads
        });

        if (existing) {
            return { success: false, error: "A result file already exists for this student, session, and term." };
        }

        const school = await School.findById(schoolId);
        const accessFee = school?.resultAccessFee || 0;
        const isPaid = accessFee === 0;

        console.log(`[UploadResult] School: ${school?.name} | Fee: ${accessFee} | isPaid: ${isPaid}`);


        // Generate 6-digit Token
        const accessToken = crypto.randomInt(100000, 999999).toString();

        const { uploadToCloudinary } = await import("@/lib/cloudinary");
        const upload = await uploadToCloudinary(file, "results");

        await Result.create({
            schoolId,
            studentId,
            session: sessionStr,
            term,
            title: title || file.name,
            fileUrl: upload.secure_url,
            public_id: upload.public_id,
            resourceType: upload.resource_type,
            fileName: file.name,
            status: 'PUBLISHED',
            isPaid: isPaid,
            accessToken
        });

        return { success: true };
    } catch (error) {
        console.error("Upload result error:", error);
        return { success: false, error: "Failed to upload result" };
    }
}