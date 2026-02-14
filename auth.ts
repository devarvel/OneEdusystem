import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import connectToDatabase from "@/lib/db";
import School from "@/models/School";
// import { compare } from "bcryptjs"; // Lazy load

import Student from "@/models/Student";
import { logAction } from "@/lib/audit";

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [
        Credentials({
            credentials: {
                email: {},
                password: {},
                slug: {}, // Tenant slug
            },
            authorize: async (credentials) => {
                if (!credentials) return null;

                await connectToDatabase();
                const { compare } = await import("bcryptjs"); // Lazy load to behave better in edge/serverless/build

                const email = credentials.email as string;
                const password = credentials.password as string;
                const slug = credentials.slug as string;

                if (!email || !password) return null;

                let user = null;

                // 0. Check Super Admin (DB First, with Bootstrap fallback)
                const { default: Admin } = await import("@/models/Admin");
                const { hash } = await import("bcryptjs"); // Lazy load

                // Check Environment Super Admin Email
                const envSuperEmail = process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAIL || process.env.SUPER_ADMIN_EMAIL;

                // If it's a super admin login attempt
                if (email === envSuperEmail) {
                    let admin = await Admin.findOne({ email }).select("+password");

                    // BOOTSTRAP: If env admin exists but NO DB record, create it.
                    if (!admin && process.env.SUPER_ADMIN_PASSWORD) {
                        try {
                            const hashedPassword = await hash(process.env.SUPER_ADMIN_PASSWORD, 10);
                            admin = await Admin.create({
                                name: 'Sovereign',
                                email: email,
                                password: hashedPassword,
                                role: 'SUPER_ADMIN'
                            });
                            console.log("[Auth] Bootstrapped Super Admin from ENV");
                        } catch (e) {
                            console.error("[Auth] Failed to bootstrap admin:", e);
                        }
                    }

                    if (admin && admin.password) {
                        const isValid = await compare(password, admin.password);
                        if (isValid) {
                            return {
                                id: admin._id.toString(),
                                name: admin.name,
                                email: admin.email,
                                role: 'SUPER_ADMIN',
                                schoolId: 'sovereign',
                                slug: 'sovereign'
                            };
                        }
                    }
                } else if (email.endsWith('@oneedu.admin')) {
                    // Allow other admins not matching env email
                    const admin = await Admin.findOne({ email }).select("+password");
                    if (admin && admin.password) {
                        const isValid = await compare(password, admin.password);
                        if (isValid) {
                            return {
                                id: admin._id.toString(),
                                name: admin.name,
                                email: admin.email,
                                role: admin.role,
                                schoolId: 'sovereign',
                                slug: 'sovereign'
                            };
                        }
                    }
                }

                // 1. Check School Admin
                const school = await School.findOne({ email }).select("+password");

                if (school && school.password) {
                    if (slug && school.slug !== slug) {
                        console.log("Slug mismatch:", slug, school.slug);
                        return null;
                    }

                    const isValid = await compare(password, school.password);
                    if (!isValid) return null;

                    user = {
                        id: school._id.toString(),
                        name: school.name,
                        email: school.email,
                        role: 'SCHOOL_ADMIN',
                        schoolId: school._id.toString(),
                        slug: school.slug,
                    };

                    logAction({
                        userId: school.email,
                        schoolId: school._id.toString(),
                        action: 'LOGIN',
                        details: { role: 'SCHOOL_ADMIN', slug: school.slug },
                        ipAddress: 'UNKNOWN'
                    });
                }

                // 2. Check Class Admin
                const { default: ClassAdmin } = await import("@/models/ClassAdmin");
                const classAdmin = await ClassAdmin.findOne({ email }).select("+password");

                if (classAdmin && classAdmin.password) {
                    // Verify Class Admin belongs to this school
                    const school = await School.findById(classAdmin.schoolId);

                    if (school) {
                        // Relaxed check: Only fail if slug IS provided and DOES NOT match
                        if (slug && school.slug !== slug) {
                            console.log(`[Auth] Slug mismatch for Class Admin. Expected ${school.slug}, Got ${slug}`);
                            return null;
                        }

                        const isValid = await compare(password, classAdmin.password);
                        if (isValid) {
                            user = {
                                id: classAdmin._id.toString(),
                                name: `${classAdmin.firstName} ${classAdmin.lastName}`,
                                email: classAdmin.email,
                                role: 'CLASS_ADMIN',
                                schoolId: school._id.toString(),
                                slug: school.slug,
                            };

                            logAction({
                                userId: classAdmin.email,
                                schoolId: school._id.toString(),
                                action: 'LOGIN',
                                details: { role: 'CLASS_ADMIN', slug: school.slug },
                                ipAddress: 'UNKNOWN'
                            });
                            return user;
                        } else {
                            console.log(`[Auth] Class Admin password invalid for ${email}`);
                        }
                    } else {
                        console.log("[Auth] School not found for Class Admin");
                    }
                }

                // 3. Check Student
                if (email.startsWith('student:')) {
                    const admissionNo = email.replace('student:', '');
                    // credentials.password could be an OTP OR a real Password/PIN
                    const inputPassword = password;

                    const school = await School.findOne({ slug });
                    if (!school) return null;

                    const student = await Student.findOne({
                        schoolId: school._id,
                        admissionNo: admissionNo
                    } as any).select("+password"); // explicit select password

                    if (student) {
                        // A. Check Password (Priority)
                        if (student.password) {
                            const isValid = await compare(inputPassword, student.password);
                            if (isValid) {
                                user = {
                                    id: student._id.toString(),
                                    name: `${student.firstName} ${student.lastName}`,
                                    email: student.email || `${admissionNo}@student.school`,
                                    role: 'STUDENT',
                                    schoolId: school._id.toString(),
                                    slug: school.slug,
                                };
                                logAction({
                                    userId: student.admissionNo,
                                    schoolId: school._id.toString(),
                                    action: 'LOGIN_STUDENT_PASS',
                                    details: { role: 'STUDENT', slug: school.slug },
                                    ipAddress: 'UNKNOWN'
                                });
                                return user;
                            }
                        }

                        // B. Check OTP (Fallback or Legacy)
                        if (student.otpSecret === inputPassword) {
                            const now = new Date();
                            if (student.lastOtpSent && (now.getTime() - student.lastOtpSent.getTime() > 15 * 60 * 1000)) {
                                console.log("OTP Expired");
                                return null;
                            }

                            user = {
                                id: student._id.toString(),
                                name: `${student.firstName} ${student.lastName}`,
                                email: student.email || `${admissionNo}@student.school`,
                                role: 'STUDENT',
                                schoolId: school._id.toString(),
                                slug: school.slug,
                            };

                            logAction({
                                userId: student.admissionNo,
                                schoolId: school._id.toString(),
                                action: 'LOGIN_STUDENT_OTP',
                                details: { role: 'STUDENT', slug: school.slug },
                                ipAddress: 'UNKNOWN'
                            });
                            return user;
                        }
                    }
                }

                return user;
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user, trigger, session }) {
            if (user) {
                token.id = user.id;
                token.role = (user as any).role;
                token.schoolId = (user as any).schoolId;
                token.slug = (user as any).slug;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                (session.user as any).id = token.id;
                (session.user as any).role = token.role;
                (session.user as any).schoolId = token.schoolId;
                (session.user as any).slug = token.slug;
            }
            return session;
        },
    },
    pages: {
        signIn: '/login',
    },
    session: { strategy: "jwt" },
});
