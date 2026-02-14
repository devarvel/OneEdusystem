
import { auth } from "@/auth";
import PaymentSettingsClient from "./PaymentSettingsClient";

export default async function PaymentSettingsPage({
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

    return <PaymentSettingsClient />;
}
