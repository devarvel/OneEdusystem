import { getStudents } from "@/actions/student";
import { auth } from "@/auth";
import StudentsClient from "@/components/admin/StudentsClient";
import { redirect } from "next/navigation";

import connectToDatabase from "@/lib/db";
import School from "@/models/School";

export default async function AdminStudentsPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const session = await auth();

    const isSuperAdmin = session?.user?.role === 'SUPER_ADMIN';
    const isSchoolAdmin = session?.user?.role === 'SCHOOL_ADMIN' && session?.user?.slug === slug;
    const isClassAdmin = session?.user?.role === 'CLASS_ADMIN' && session?.user?.slug === slug;

    if (!session || (!isSuperAdmin && !isSchoolAdmin && !isClassAdmin)) {
        redirect(`/login?callbackUrl=/${slug}/admin/students`);
    }

    let schoolId = session.user.schoolId;

    if (isSuperAdmin) {
        await connectToDatabase();
        const school = await School.findOne({ slug }).select('_id');
        if (!school) {
            return <div>School not found</div>;
        }
        schoolId = school._id.toString();
    }

    const { success, data: students } = await getStudents(schoolId);

    return <StudentsClient initialStudents={students || []} slug={slug} />;
}
