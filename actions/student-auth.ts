
"use server";

import connectToDatabase from "@/lib/db";
import Student from "@/models/Student";
import School from "@/models/School";
import { sendEmail } from "@/lib/email";
import { logAction } from "@/lib/audit";

export async function sendStudentOtp(slug: string, admissionNo: string) {
    try {
        await connectToDatabase();

        // 1. Find School by Slug
        const school = await School.findOne({ slug });
        if (!school) return { error: "School not found" };

        // 2. Find Student by Admission No & School
        // Mongoose generic fix: cast to any to avoid "No overload matches" for custom fields in strict mode
        const student = await Student.findOne({
            schoolId: school._id,
            admissionNo: admissionNo.toUpperCase()
        } as any);

        if (!student) return { error: "Student not found" };
        if (!student.email) return { error: "No email linked to this student ID. Contact Admin." };

        // 3. Generate OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
        const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

        // 4. Save to Student
        student.otpSecret = otp;
        student.lastOtpSent = new Date();
        await student.save();

        // 5. Send Email
        await sendEmail(
            student.email,
            `Your OneEdu Access Code`,
            `<p>Your access code for <strong>${school.name}</strong> is: <strong>${otp}</strong></p><p>Expires in 15 minutes.</p>`
        );

        // Audit Log
        await logAction({
            userId: student.email || admissionNo,
            schoolId: school._id.toString(),
            action: 'SEND_OTP',
            details: { admissionNo, email: student.email },
        });

        return { success: true, email: student.email, message: "OTP sent to registered email" };

    } catch (error) {
        console.error("Send OTP Error", error);
        return { error: "System Error" };
    }
}
