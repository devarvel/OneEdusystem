import { getAnnouncements } from "@/actions/announcement";
import { auth } from "@/auth";
import AnnouncementsClient from "@/components/admin/AnnouncementsClient";
import { redirect } from "next/navigation";

import connectToDatabase from "@/lib/db";
import School from "@/models/School";

export default async function AnnouncementsPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const session = await auth();

    const isSuperAdmin = session?.user?.role === 'SUPER_ADMIN';
    const isSchoolAdmin = session?.user?.role === 'SCHOOL_ADMIN' && session?.user?.slug === slug;

    if (!session || (!isSuperAdmin && !isSchoolAdmin)) {
        redirect(`/login?callbackUrl=/${slug}/admin/announcements`);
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

    const { data } = await getAnnouncements(schoolId);

    return <AnnouncementsClient initialData={data || []} slug={slug} schoolId={schoolId} />;
}
