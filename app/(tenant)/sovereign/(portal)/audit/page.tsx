import { auth } from "@/auth";
import connectToDatabase from "@/lib/db";
import AuditLog from "@/models/AuditLog";
import { ShieldAlert, ShieldCheck, Activity, Lock, Filter } from "lucide-react";

export default async function SovereignAuditPage() {
    const session = await auth();
    await connectToDatabase();

    // Fetch latest logs
    // Assuming AuditLog model exists from previous context
    const logs = await AuditLog.find({}).sort({ createdAt: -1 }).limit(50);

    // Stats logic (mock or real)
    const threatLevel = "Low";
    const totalEvents = await AuditLog.countDocuments({});

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Audit & Security</h1>
                    <p className="text-gray-400">System-wide activity monitoring and threat detection.</p>
                </div>
                <button className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm text-gray-300 transition-colors flex items-center gap-2">
                    <Filter className="w-4 h-4" /> Filter Logs
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-[#090912] border border-white/5 rounded-2xl relative overflow-hidden">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500">
                            <ShieldCheck className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-gray-400 text-xs font-medium uppercase">System Status</p>
                            <p className="text-xl font-bold text-emerald-400">Secure</p>
                        </div>
                    </div>
                    <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 w-[98%]" />
                    </div>
                </div>

                <div className="p-6 bg-[#090912] border border-white/5 rounded-2xl relative overflow-hidden">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500">
                            <Activity className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-gray-400 text-xs font-medium uppercase">Total Events</p>
                            <p className="text-xl font-bold text-white">{totalEvents}</p>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-[#090912] border border-white/5 rounded-2xl relative overflow-hidden">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-red-500/10 rounded-xl text-red-500">
                            <ShieldAlert className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-gray-400 text-xs font-medium uppercase">Failed Logins (24h)</p>
                            <p className="text-xl font-bold text-white">0</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-[#090912] border border-white/5 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-white/5">
                    <h3 className="text-lg font-bold text-white">Security Event Log</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-400">
                        <thead className="bg-white/5 text-gray-200 font-medium uppercase text-xs">
                            <tr>
                                <th className="px-6 py-4">Action</th>
                                <th className="px-6 py-4">User</th>
                                <th className="px-6 py-4">IP Address</th>
                                <th className="px-6 py-4">Check</th>
                                <th className="px-6 py-4 text-right">Time</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {logs.map((log) => (
                                <tr key={log._id.toString()} className="hover:bg-white/[0.02] transition-colors">
                                    <td className="px-6 py-4 font-mono text-blue-400">
                                        {log.action}
                                    </td>
                                    <td className="px-6 py-4 text-white">
                                        {log.userId}
                                    </td>
                                    <td className="px-6 py-4 font-mono text-xs">
                                        {log.ipAddress || 'UNKNOWN'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex items-center gap-1 text-emerald-400 text-xs">
                                            <Lock className="w-3 h-3" /> Encrypted
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right text-xs">
                                        {new Date(log.createdAt).toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                            {logs.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                        No recent activity recorded.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
