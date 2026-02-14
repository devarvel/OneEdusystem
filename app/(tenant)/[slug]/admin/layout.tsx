
import React from 'react';
import { notFound, redirect } from 'next/navigation';
import connectToDatabase from '@/lib/db';
import School from '@/models/School';
import SetupFeePayment from '@/components/SetupFeePayment';
import { auth } from '@/auth';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default async function AdminLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    await connectToDatabase();

    // 1. Authenticate User
    const session = await auth();

    console.log('[AdminLayout] Session:', {
        slug,
        userSlug: session?.user?.slug,
        role: session?.user?.role,
        id: session?.user?.id
    });

    if (!session || !session.user) {
        console.log('[AdminLayout] Redirecting to login - No session');
        redirect(`/login?callbackUrl=/${slug}/admin`);
    }

    // 2. Authorization (Simple Scope Check)
    // Ensure user belongs to THIS school
    if (session.user.slug !== slug && session.user.role !== 'SUPER_ADMIN') {
        return (
            <div className="h-screen flex items-center justify-center text-red-500">
                Unauthorized Access (Scope Mismatch)
            </div>
        );
    }

    // 3. Fetch School Data
    const school = await School.findOne({ slug });

    if (!school) {
        return notFound();
    }

    // 4. Billing Gate / Census Model Logic
    // Statuses: 'TRIAL', 'ACTIVE', 'GRACE', 'LOCKED'
    // If LOCKED or (EXPIRED TRIAL and not ACTIVE), block.

    const isTrialActive = school.trialStatus === 'ACTIVE' && new Date() < new Date(school.trialEndsAt);
    const isGraceActive = school.billingStatus === 'GRACE';
    const isFullyActive = school.billingStatus === 'ACTIVE';

    const canAccess = isTrialActive || isFullyActive || isGraceActive;

    if (!canAccess) {
        // Show Payment Wall
        // We pass necessary payment details
        const invoiceAmount = school.overrideAmount || school.baseAmount || 500000; // Fallback or Census Calc

        return (
            <SetupFeePayment
                school={{
                    name: school.name,
                    email: school.email,
                    invoiceAmount: invoiceAmount
                }}
            />
        );
    }

    // 5. Render Admin Dashboard
    return (
        <div className="min-h-screen bg-[#050510] text-gray-100 flex font-sans selection:bg-purple-500 selection:text-white">
            <AdminSidebar
                school={{
                    name: school.name,
                    slug: school.slug,
                    logo: school.logo
                }}
                role={session.user.role}
            />

            <main className="flex-1 md:ml-72 p-4 md:p-8 relative z-0 pt-16 md:pt-8 min-h-screen">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
