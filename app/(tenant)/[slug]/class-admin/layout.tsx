
import React from 'react';
import { notFound, redirect } from 'next/navigation';
import connectToDatabase from '@/lib/db';
import School from '@/models/School';
import { auth } from '@/auth';

export default async function ClassAdminLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    await connectToDatabase();

    const session = await auth();
    if (!session || !session.user) {
        redirect(`/login?callbackUrl=/${slug}/class-admin`);
    }

    if (session.user.slug !== slug) {
        return <div>Unauthorized (Scope Mismatch)</div>;
    }

    // TODO: Check if role is CLASS_ADMIN or SCHOOL_ADMIN
    // For now, School Admin can also access.

    return (
        <div className="min-h-screen bg-slate-50 flex">
            <aside className="w-64 bg-indigo-900 text-white p-4 hidden md:block">
                <div className="font-bold text-xl mb-10">Class Portal</div>
                <nav className="space-y-2">
                    <a href={`/${slug}/class-admin`} className="block px-4 py-2 hover:bg-indigo-800 rounded transition-colors opacity-75 hover:opacity-100">Upload Results</a>
                    <a href={`/${slug}/class-admin/promotion`} className="block px-4 py-2 hover:bg-indigo-800 rounded transition-colors opacity-75 hover:opacity-100">Promotion Manager</a>
                </nav>
            </aside>

            <main className="flex-1 p-8 overflow-y-auto">
                {children}
            </main>
        </div>
    );
}
