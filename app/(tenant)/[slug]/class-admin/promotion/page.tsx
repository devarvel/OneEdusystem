
import React from 'react';
import connectToDatabase from '@/lib/db';
import Student from '@/models/Student';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export default async function PromotionManagerPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const session = await auth();

    // TODO: Verify Class Admin permissions strictly
    if (!session || session.user.slug !== slug) {
        redirect('/login');
    }

    await connectToDatabase();

    // Fetch Students for this School (Ideally filter by Class assigned to this Admin)
    // For MVP, Class Admin sees ALL students? Or we iterate filtering in UI?
    // Let's just fetch all for now and group by Class in UI or just show a list.
    // Better: Allow filtering by Class in the UI. 
    // For now: Fetch all non-deleted students suitable for promotion (not GRADUATED/WITHDRAWN yet?)
    // Actually, we want to see everyone to manage their status.

    const students = await Student.find({
        schoolId: session.user.schoolId,
        isDeleted: false
    } as any).sort({ currentClass: 1, lastName: 1 });

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6 text-indigo-900">Promotion Manager</h1>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <p className="mb-4 text-gray-600">
                    Mark students as <strong>READY</strong> to be promoted to the next class, or <strong>REPEAT</strong> to stay in the current class.
                    <br />
                    <em>Note: Actual promotion happens when the School Admin runs the "Execute Promotion" action.</em>
                </p>

                {/* We need a Client Component here to handle the state toggling interactively */}
                <PromotionList clientStudents={JSON.parse(JSON.stringify(students))} />
            </div>
        </div>
    );
}

// Inline Client Component for simplicity (or extract to separate file)
import PromotionList from './PromotionList';
