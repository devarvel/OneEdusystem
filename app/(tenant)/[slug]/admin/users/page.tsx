import { getClassAdmins } from "@/actions/user";
import { auth } from "@/auth";
import UsersClient from "@/components/admin/UsersClient";
import { redirect } from "next/navigation";
import connectToDatabase from "@/lib/db";
import School from "@/models/School";

export default async function AdminUsersPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const session = await auth();

    const isSuperAdmin = session?.user?.role === 'SUPER_ADMIN';
    const isSchoolAdmin = session?.user?.role === 'SCHOOL_ADMIN' && session?.user?.slug === slug;



    console.log('[AdminUsersPage] Checks:', { isSuperAdmin, isSchoolAdmin, slug, userSlug: session?.user?.slug });

    if (!session || (!isSuperAdmin && !isSchoolAdmin)) {
        console.log('[AdminUsersPage] Access Denied - Unauthorized');
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-gray-400">
                <h2 className="text-xl font-bold text-white mb-2">Access Restriced</h2>
                <p>You do not have permission to view this page.</p>
            </div>
        );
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

    const { success, data: users } = await getClassAdmins(schoolId);

    return <UsersClient initialUsers={users || []} slug={slug} />;
}
