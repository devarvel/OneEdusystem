
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getParents } from "@/actions/parent";
import ParentsClient from "@/components/admin/ParentsClient";

import connectToDatabase from "@/lib/db";
import School from "@/models/School";

export default async function ParentsPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const session = await auth();

    const isSuperAdmin = session?.user?.role === 'SUPER_ADMIN';
    const isSchoolAdmin = session?.user?.role === 'SCHOOL_ADMIN' && session?.user?.slug === slug;

    if (!session || (!isSuperAdmin && !isSchoolAdmin)) {
        redirect(`/login?callbackUrl=/${slug}/admin/parents`);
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

    const { data } = await getParents(schoolId);

    return <ParentsClient initialData={data || []} slug={slug} schoolId={schoolId} />;
}
