import StudentForm from "@/components/admin/StudentForm";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function NewStudentPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const session = await auth();

    if (!session || session.user.slug !== slug) {
        redirect(`/login?callbackUrl=/${slug}/admin/students/new`);
    }

    let assignedClasses: string[] | undefined = undefined;

    if (session.user.role === 'CLASS_ADMIN') {
        const { default: connectToDatabase } = await import("@/lib/db");
        const { default: ClassAdmin } = await import("@/models/ClassAdmin");

        await connectToDatabase();
        const admin = await ClassAdmin.findOne({ email: session.user.email });
        if (admin && admin.assignedClasses) {
            assignedClasses = JSON.parse(JSON.stringify(admin.assignedClasses));
        }
    }

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-white mb-8 text-center">Add New Student</h1>
            <StudentForm slug={slug} assignedClasses={assignedClasses} />
        </div>
    );
}
