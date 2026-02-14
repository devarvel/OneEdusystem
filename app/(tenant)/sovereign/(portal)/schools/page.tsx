import Link from "next/link";
import connectToDatabase from "@/lib/db";
import School from "@/models/School";
import { refreshSchoolBilling } from "@/actions/billing";
import { Search, Building, MoreHorizontal, RefreshCw, Settings, Shield } from "lucide-react";

export default async function SovereignSchoolsPage() {
    await connectToDatabase();
    const schools = await School.find().sort({ createdAt: -1 });

    return (
        <div className="min-h-screen bg-[#050510] text-white p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/20 text-purple-400">
                                <Shield className="w-5 h-5" />
                            </div>
                            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
                                Sovereign Portal
                            </h1>
                        </div>
                        <p className="text-gray-400 text-sm">Global visibility and control over all tenant schools.</p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 backdrop-blur-sm">
                        <div className="text-gray-400 text-xs uppercase font-medium mb-1">Total Schools</div>
                        <div className="text-2xl font-bold text-white">{schools.length}</div>
                    </div>
                    {/* Add more stats if available */}
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-sm overflow-hidden shadow-2xl">
                    <div className="p-6 border-b border-white/5 flex items-center justify-between">
                        <h2 className="font-semibold text-white">Active Tenants</h2>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input
                                type="text"
                                placeholder="Filter schools..."
                                className="bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-purple-500/50 w-64"
                            />
                        </div>
                    </div>

                    <table className="min-w-full divide-y divide-white/5">
                        <thead className="bg-white/[0.02]">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">School</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Census</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Plan</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">License Ends</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 bg-transparent">
                            {schools.map((school: any) => (
                                <tr key={school._id} className="hover:bg-white/[0.02] transition-colors group">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-10 w-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center mr-4 text-gray-400 group-hover:bg-purple-500/10 group-hover:text-purple-400 group-hover:border-purple-500/20 transition-all">
                                                <Building className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium text-white group-hover:text-purple-300 transition-colors">
                                                    {school.name}
                                                </div>
                                                <div className="text-xs text-gray-500 font-mono mt-0.5">
                                                    {school.slug}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                        {school.studentCountAtCensus || 0}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium text-white">{school.billingMode === 'TERM_ONLY' ? 'Term Subscription' : 'Standard'}</span>
                                            <span className="text-xs text-gray-500">₦{(school.monthlyFee || 0).toLocaleString()}/mo</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${school.billingStatus === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                            school.billingStatus === 'TRIAL' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                                school.billingStatus === 'GRACE' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                                                    'bg-red-500/10 text-red-400 border-red-500/20'
                                            }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${school.billingStatus === 'ACTIVE' ? 'bg-emerald-400' :
                                                school.billingStatus === 'TRIAL' ? 'bg-blue-400' :
                                                    school.billingStatus === 'GRACE' ? 'bg-orange-400' :
                                                        'bg-red-400'
                                                }`} />
                                            {school.billingStatus}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                        {new Date(school.termEndDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex items-center justify-end gap-2">
                                        <form action={async () => {
                                            "use server";
                                            await refreshSchoolBilling(school._id);
                                        }}>
                                            <button
                                                type="submit"
                                                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                                                title="Sync Billing"
                                            >
                                                <RefreshCw className="w-4 h-4" />
                                            </button>
                                        </form>
                                        <Link
                                            href={`/sovereign/schools/${school._id}/manage`}
                                            className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition-colors border border-transparent hover:border-blue-500/20"
                                            title="Manage School"
                                        >
                                            <Settings className="w-4 h-4" />
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
