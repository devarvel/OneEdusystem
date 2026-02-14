
import connectToDatabase from "@/lib/db";
import AuditLog from "@/models/AuditLog";
import { auth } from "@/auth";

export default async function AdminLogsPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const { slug } = await params;
    await connectToDatabase();
    const session = await auth();

    // Authorization already in Layout but double check?
    // Layout handles it.

    const logs = await AuditLog.find({
        schoolId: session?.user?.schoolId
    } as any)
        .sort({ createdAt: -1 })
        .limit(50);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Audit Logs</h1>
                <span className="text-sm text-gray-500">Last 50 Actions</span>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden border">
                <table className="min-w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-600 font-medium">
                        <tr>
                            <th className="px-6 py-4">Time</th>
                            <th className="px-6 py-4">Actor</th>
                            <th className="px-6 py-4">Action</th>
                            <th className="px-6 py-4">Details</th>
                            <th className="px-6 py-4">IP</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {logs.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                                    No activity recorded yet.
                                </td>
                            </tr>
                        ) : (
                            logs.map((log: any) => (
                                <tr key={log._id}>
                                    <td className="px-6 py-4 text-gray-500">
                                        {new Date(log.createdAt).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        {log.userId}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${log.action === 'LOGIN' ? 'bg-green-100 text-green-800' :
                                            log.action === 'PAY_INVOICE' ? 'bg-purple-100 text-purple-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                            {log.action}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 font-mono text-xs">
                                        {JSON.stringify(log.details)}
                                    </td>
                                    <td className="px-6 py-4 text-gray-500">
                                        {log.ipAddress}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
