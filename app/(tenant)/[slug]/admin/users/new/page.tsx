import UserForm from "@/components/admin/UserForm";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import connectToDatabase from "@/lib/db";
import School from "@/models/School";

export default async function NewUserPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const session = await auth();

    const isSuperAdmin = session?.user?.role === 'SUPER_ADMIN';
    const isSchoolAdmin = session?.user?.role === 'SCHOOL_ADMIN' && session?.user?.slug === slug;

    if (!session || (!isSuperAdmin && !isSchoolAdmin)) {
        redirect(`/login?callbackUrl=/${slug}/admin/users/new`);
    }

    let schoolId = session.user.schoolId;

    if (isSuperAdmin) {
        await connectToDatabase();
        const school = await School.findOne({ slug }).select('_id');
        if (school) {
            schoolId = school._id.toString();
        }
    }

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-white mb-8 text-center">Add Class Admin</h1>
            <UserForm slug={slug} schoolId={schoolId} />
        </div>
    );
}
