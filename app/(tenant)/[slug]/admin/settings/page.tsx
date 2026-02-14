
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import School from "@/models/School";
import SettingsClient from "@/components/admin/SettingsClient";
import connectToDatabase from "@/lib/db";

export default async function SettingsPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const session = await auth();

    const isSuperAdmin = session?.user?.role === 'SUPER_ADMIN';
    const isSchoolAdmin = session?.user?.role === 'SCHOOL_ADMIN' && session?.user?.slug === slug;

    if (!session || (!isSuperAdmin && !isSchoolAdmin)) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-gray-400">
                <h2 className="text-xl font-bold text-white mb-2">Access Restriced</h2>
                <p>You do not have permission to view this page.</p>
            </div>
        );
    }

    await connectToDatabase();

    let schoolId = session.user.schoolId;
    if (isSuperAdmin) {
        const schoolObj = await School.findOne({ slug }).select('_id');
        if (schoolObj) schoolId = schoolObj._id.toString();
    }

    const school = await School.findById(schoolId);

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-white mb-2">School Settings</h1>
            <p className="text-gray-400 mb-8">Customize your school's branding and appearance.</p>
            <SettingsClient school={JSON.parse(JSON.stringify(school))} />
        </div>
    );
}
