
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getAuditLogs } from "@/actions/audit";
import { Activity, Clock, ShieldAlert } from "lucide-react";

import connectToDatabase from "@/lib/db";
import School from "@/models/School";

export default async function ActivityPage({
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
        redirect(`/login?callbackUrl=/${slug}/admin/activity`);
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

    const { data: logs } = await getAuditLogs(schoolId);

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-white mb-2">Activity Log</h1>
            <p className="text-gray-400 mb-8">Recent system actions and security events.</p>

            <div className="bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden">
                <div className="divide-y divide-white/5">
                    {logs?.length > 0 ? (
                        logs.map((log: any) => (
                            <div key={log._id} className="p-4 flex items-start gap-4 hover:bg-white/[0.02] transition-colors">
                                <div className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${log.severity === 'HIGH' ? 'bg-red-500/20 text-red-400' :
                                    log.severity === 'MEDIUM' ? 'bg-orange-500/20 text-orange-400' :
                                        'bg-blue-500/20 text-blue-400'
                                    }`}>
                                    <Activity className="w-4 h-4" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <p className="text-sm font-medium text-white truncate">
                                            {log.action} <span className="text-gray-500 font-normal">by {log.performedBy || log.userId}</span>
                                        </p>
                                        <div className="flex items-center text-xs text-gray-500 whitespace-nowrap ml-4">
                                            <Clock className="w-3 h-3 mr-1" />
                                            {new Date(log.createdAt).toLocaleString()}
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-400 font-mono bg-black/20 p-1.5 rounded inline-block">
                                        {typeof log.details === 'object' ? JSON.stringify(log.details) : log.details || 'No details provided'}
                                    </p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-12 text-center text-gray-500">
                            <ShieldAlert className="w-12 h-12 mx-auto mb-3 opacity-20" />
                            No activity recorded yet.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
