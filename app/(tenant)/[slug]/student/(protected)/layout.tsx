import React from 'react';
import { notFound, redirect } from 'next/navigation';
import connectToDatabase from '@/lib/db';
import School from '@/models/School';
import { auth } from '@/auth';
import StudentSidebar from '@/components/student/StudentSidebar';
import Providers from '@/components/Providers';

export default async function StudentLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    await connectToDatabase();

    const session = await auth();

    console.log('[StudentLayout] Session:', {
        slug,
        userSlug: session?.user?.slug,
        role: session?.user?.role,
        id: session?.user?.id
    });

    if (!session || !session.user) {
        redirect(`/${slug}/student/login`);
    }

    // Role Check
    if (session.user.role !== 'STUDENT') {
        // Maybe they are admin trying to view? 
        // For now simpler to redirect or show error
        return <div className="p-8 text-red-500">Student Access Only</div>
    }

    if (session.user.slug !== slug) {
        return <div className="p-8 text-red-500">Access Denied (School Mismatch)</div>
    }

    const school = await School.findOne({ slug });
    if (!school) return notFound();

    return (
        <div className="min-h-screen bg-[#050510] flex font-sans selection:bg-purple-500 selection:text-white">
            <StudentSidebar
                school={{
                    name: school.name,
                    slug: school.slug,
                    logo: school.logo
                }}
                student={{
                    name: session.user.name || 'Student',
                    id: session.user.id
                }}
            />

            <main className="flex-1 ml-64 p-8 relative z-0 overflow-y-auto h-screen">
                <div className="max-w-5xl mx-auto">
                    <Providers session={session}>
                        {children}
                    </Providers>
                </div>
            </main>
        </div>
    );
}
