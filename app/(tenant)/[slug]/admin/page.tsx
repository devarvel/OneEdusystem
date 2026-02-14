import { auth } from "@/auth";
import { Users, CreditCard, Calendar, TrendingUp, BookOpen, ListChecks, FileText } from "lucide-react";
import { redirect } from "next/navigation";
import { getSchoolAdminStats, getClassAdminStats } from "@/actions/dashboard";


export default async function AdminDashboardPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const session = await auth();

    if (!session || !session.user) {
        redirect(`/login?callbackUrl=/${slug}/admin`);
    }

    const { role, email, schoolId } = session.user;
    const isClassAdmin = role === 'CLASS_ADMIN';

    if (isClassAdmin) {
        const statsRes = await getClassAdminStats(email!);
        const stats = statsRes.success && statsRes.data ? statsRes.data : {
            assignedClassesCount: 0,
            totalStudents: 0,
            classes: []
        };

        return (
            <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-2">Class Admin Workspace</h1>
                        <p className="text-gray-400">Manage your assigned learners and academic tasks.</p>
                    </div>
                </div>

                {/* Class Admin Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="p-6 rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-500/10 to-blue-500/5 backdrop-blur-sm">
                        <div className="flex items-center gap-4 mb-2">
                            <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400"><BookOpen size={20} /></div>
                            <span className="text-sm text-gray-400">Assigned Classes</span>
                        </div>
                        <p className="text-3xl font-bold text-white">{stats.assignedClassesCount}</p>
                    </div>
                    <div className="p-6 rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-purple-500/5 backdrop-blur-sm">
                        <div className="flex items-center gap-4 mb-2">
                            <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400"><Users size={20} /></div>
                            <span className="text-sm text-gray-400">Total Students</span>
                        </div>
                        <p className="text-3xl font-bold text-white">{stats.totalStudents}</p>
                    </div>
                    <div className="p-6 rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 backdrop-blur-sm">
                        <div className="flex items-center gap-4 mb-2">
                            <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400"><ListChecks size={20} /></div>
                            <span className="text-sm text-gray-400">Result Status</span>
                        </div>
                        <p className="text-3xl font-bold text-white">Pending</p>
                    </div>
                </div>

                {/* Quick Actions for Class Admin */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 rounded-2xl border border-white/10 bg-white/[0.02]">
                        <h3 className="font-bold text-white mb-4">Pending Actions</h3>
                        <ul className="space-y-3">
                            <li className="flex items-center gap-3 text-sm text-gray-300 p-3 bg-white/5 rounded-lg border border-white/5">
                                <div className="w-2 h-2 rounded-full bg-yellow-500" />
                                Upload JSS1 Mathematics Results
                            </li>
                            <li className="flex items-center gap-3 text-sm text-gray-300 p-3 bg-white/5 rounded-lg border border-white/5">
                                <div className="w-2 h-2 rounded-full bg-blue-500" />
                                Complete Promotion Checklist for JSS 2
                            </li>
                        </ul>
                    </div>

                    <div className="p-6 rounded-2xl border border-white/10 bg-white/[0.02]">
                        <h3 className="font-bold text-white mb-4">Quick Links</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <button className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-center border border-white/5">
                                <FileText className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                                <span className="text-xs font-medium text-gray-300">Upload Results</span>
                            </button>
                            <button className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-center border border-white/5">
                                <ListChecks className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                                <span className="text-xs font-medium text-gray-300">Promotions</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Default: School Admin View
    const statsRes = await getSchoolAdminStats(schoolId!);
    const statsData = statsRes.success && statsRes.data ? statsRes.data : {
        totalStudents: 0,
        totalStaff: 0,
        activeSession: "N/A",
        currentTerm: "N/A",
        billingStatus: "Trial"
    };

    const stats = [
        {
            label: "Total Students",
            value: statsData.totalStudents.toString(),
            change: "+0%", // TODO: Implement growth logic
            icon: <Users className="w-6 h-6 text-blue-400" />,
            color: "from-blue-500/10 to-blue-500/5",
            border: "border-blue-500/20"
        },
        {
            label: "Active Session",
            value: statsData.activeSession,
            change: `Term ${statsData.currentTerm}`,
            icon: <Calendar className="w-6 h-6 text-purple-400" />,
            color: "from-purple-500/10 to-purple-500/5",
            border: "border-purple-500/20"
        },
        {
            label: "Billing Status",
            value: statsData.billingStatus,
            change: "T1 Plan", // Todo: fetch real tier
            icon: <CreditCard className="w-6 h-6 text-emerald-400" />,
            color: "from-emerald-500/10 to-emerald-500/5",
            border: "border-emerald-500/20"
        }
    ];

    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">School Overview</h1>
                    <p className="text-gray-400">Strategic insight and financial control.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-gray-300 hover:bg-white/10 transition-colors">
                        Download Report
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {stats.map((stat, i) => (
                    <div key={i} className={`p-6 rounded-2xl border ${stat.border} bg-gradient-to-br ${stat.color} backdrop-blur-sm relative overflow-hidden group`}>
                        <div className="flex items-start justify-between mb-4">
                            <div className="p-3 bg-white/5 rounded-xl border border-white/5 group-hover:scale-110 transition-transform">
                                {stat.icon}
                            </div>
                            <span className="text-xs font-medium px-2 py-1 rounded bg-white/5 text-gray-400 border border-white/5">
                                {stat.change}
                            </span>
                        </div>
                        <h3 className="text-gray-400 text-sm font-medium mb-1">{stat.label}</h3>
                        <p className="text-3xl font-bold text-white tracking-tight">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Placeholder for Charts/Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-white">Recent Activity</h3>
                        <button className="text-xs text-blue-400 hover:text-blue-300">View All</button>
                    </div>
                    <div className="h-64 flex items-center justify-center text-gray-500 border border-dashed border-white/10 rounded-xl bg-white/[0.01]">
                        Chart Placeholder
                    </div>
                </div>
                <div className="p-6 rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-white">Overview Actions</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <button className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-left transition-all group">
                            <TrendingUp className="w-5 h-5 text-blue-400 mb-3 group-hover:scale-110 transition-transform" />
                            <div className="font-medium text-white text-sm">Finances</div>
                            <div className="text-xs text-gray-500 mt-1">View inflows</div>
                        </button>
                        <button className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-left transition-all group">
                            <Users className="w-5 h-5 text-purple-400 mb-3 group-hover:scale-110 transition-transform" />
                            <div className="font-medium text-white text-sm">Staff</div>
                            <div className="text-xs text-gray-500 mt-1">Manage roles</div>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
