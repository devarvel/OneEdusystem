import { auth } from "@/auth";
import School from "@/models/School";
import connectToDatabase from "@/lib/db";
import {
    UserPlus,
    Hourglass,
    CheckCircle2,
    XCircle,
    MoreHorizontal,
    Search
} from "lucide-react";

export default async function SovereignOnboardingPage() {
    const session = await auth();
    await connectToDatabase();

    // Fetch schools in TRIAL or recently created
    const trialSchools = await School.find({
        billingStatus: 'TRIAL'
    } as any).sort({ createdAt: -1 });

    // Stats
    const activeTrials = trialSchools.filter(s => s.trialStatus === 'ACTIVE').length;
    const expiredTrials = trialSchools.filter(s => s.trialStatus === 'EXPIRED').length;
    // Mock conversion rate
    const conversionRate = "12%";

    const stats = [
        {
            label: "Active Trials",
            value: activeTrials.toString(),
            icon: <Hourglass className="w-5 h-5 text-blue-400" />,
            bg: "bg-blue-500/10",
        },
        {
            label: "Expired Trials",
            value: expiredTrials.toString(),
            icon: <XCircle className="w-5 h-5 text-red-400" />,
            bg: "bg-red-500/10",
        },
        {
            label: "Conversion Rate",
            value: conversionRate,
            icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
            bg: "bg-emerald-500/10",
        },
        {
            label: "New This Week",
            value: trialSchools.length.toString(), // Mock
            icon: <UserPlus className="w-5 h-5 text-purple-400" />,
            bg: "bg-purple-500/10",
        }
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Trials & Onboarding</h1>
                    <p className="text-gray-400">Monitor school signups and trial progressions.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <div key={i} className="p-6 bg-[#090912] border border-white/5 rounded-2xl flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${stat.bg}`}>
                            {stat.icon}
                        </div>
                        <div>
                            <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">{stat.label}</p>
                            <p className="text-2xl font-bold text-white">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-[#090912] border border-white/5 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-white/5 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">Onboarding Queue</h3>
                    <div className="relative">
                        <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search trials..."
                            className="bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500 w-64"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-400">
                        <thead className="bg-white/5 text-gray-200 font-medium uppercase text-xs">
                            <tr>
                                <th className="px-6 py-4">School</th>
                                <th className="px-6 py-4">Trial Ends</th>
                                <th className="px-6 py-4">Students</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {trialSchools.map((school) => (
                                <tr key={school._id.toString()} className="hover:bg-white/[0.02] transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-white">{school.name}</div>
                                        <div className="text-xs text-gray-500">{school.email}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {new Date(school.termEndDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        {school.studentCountAtCensus || 0}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${school.trialStatus === 'ACTIVE'
                                                ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                                : 'bg-red-500/10 text-red-400 border-red-500/20'
                                            }`}>
                                            {school.trialStatus}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="text-blue-400 hover:text-blue-300 mr-4 text-xs font-bold">Extend</button>
                                        <button className="text-gray-500 hover:text-white">
                                            <MoreHorizontal className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {trialSchools.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                        No active trials found.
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
