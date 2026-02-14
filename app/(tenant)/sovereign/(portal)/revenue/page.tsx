import { auth } from "@/auth";
import School from "@/models/School";
import connectToDatabase from "@/lib/db";
import { formatCurrency } from "@/lib/billing-utils";
import {
    CreditCard,
    TrendingUp,
    Download,
    AlertCircle,
    CheckCircle2,
    DollarSign,
    MoreHorizontal
} from "lucide-react";

export default async function SovereignRevenuePage() {
    const session = await auth();
    // Assuming protected by layout

    await connectToDatabase();

    // Fetch all schools for aggregation
    const schools = await School.find({}).sort({ createdAt: -1 });

    // Calculate Stats
    let totalRevenue = 0;
    let outstandingRevenue = 0;
    let paidSchools = 0;
    let activeSchools = 0;

    schools.forEach(school => {
        // Mock revenue calculation based on Tier & Base Amount
        // In real app, check payment records. 
        // For MVP, if isSetupFeePaid OR checking baseAmount?
        // Let's assume `baseAmount` is expected revenue per term

        if (school.billingStatus === 'ACTIVE') {
            activeSchools++;
            // If we assume they paid to be active?
            totalRevenue += school.baseAmount || 0;
            paidSchools++;
        } else if (school.billingStatus === 'GRACE' || school.billingStatus === 'LOCKED') {
            outstandingRevenue += school.baseAmount || 0;
        }
    });

    const stats = [
        {
            label: "Total Revenue (Term)",
            value: formatCurrency(totalRevenue),
            change: "+12%",
            icon: <DollarSign className="w-5 h-5 text-emerald-400" />,
            bg: "bg-emerald-500/10",
            text: "text-emerald-500"
        },
        {
            label: "Outstanding Invoices",
            value: formatCurrency(outstandingRevenue),
            change: "3 Schools",
            icon: <AlertCircle className="w-5 h-5 text-red-400" />,
            bg: "bg-red-500/10",
            text: "text-red-500"
        },
        {
            label: "Active Paying Schools",
            value: paidSchools.toString(),
            change: `${((paidSchools / (schools.length || 1)) * 100).toFixed(0)}% Conv.`,
            icon: <CheckCircle2 className="w-5 h-5 text-blue-400" />,
            bg: "bg-blue-500/10",
            text: "text-blue-500"
        },
        {
            label: "Avg Rev / School",
            value: formatCurrency(paidSchools ? totalRevenue / paidSchools : 0),
            change: "Stable",
            icon: <TrendingUp className="w-5 h-5 text-purple-400" />,
            bg: "bg-purple-500/10",
            text: "text-purple-500"
        }
    ];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Billing & Revenue</h1>
                    <p className="text-gray-400">Track and manage platform monetization.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm text-gray-300 transition-colors flex items-center gap-2">
                        <Download className="w-4 h-4" /> Export Report
                    </button>
                    <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-colors">
                        Create Invoice
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <div key={i} className="p-6 bg-[#090912] border border-white/5 rounded-2xl relative overflow-hidden group">
                        <div className="flex items-start justify-between mb-4">
                            <div className={`p-3 rounded-xl ${stat.bg} ${stat.text}`}>
                                {stat.icon}
                            </div>
                            <span className={`text-xs font-medium px-2 py-1 rounded bg-white/5 ${stat.text.replace('500', '400')} border border-white/5`}>
                                {stat.change}
                            </span>
                        </div>
                        <h3 className="text-gray-400 text-sm font-medium mb-1">{stat.label}</h3>
                        <p className="text-2xl font-bold text-white tracking-tight">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* School Revenue Table */}
            <div className="bg-[#090912] border border-white/5 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-white/5 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">School Revenue Ledger</h3>

                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Search schools..."
                            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 w-64"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-400">
                        <thead className="bg-white/5 text-gray-200 font-medium uppercase text-xs">
                            <tr>
                                <th className="px-6 py-4">School</th>
                                <th className="px-6 py-4">Tier</th>
                                <th className="px-6 py-4">Invoiced Amount</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Last Payment</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {schools.map((school) => (
                                <tr key={school._id.toString()} className="hover:bg-white/[0.02] transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-white">{school.name}</div>
                                        <div className="text-xs text-gray-500">{school.studentCountAtCensus || 0} Students</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex items-center px-2 py-1 rounded-md bg-white/5 border border-white/10 text-xs font-mono text-gray-300">
                                            {school.pricingTier}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-white">
                                        {formatCurrency(school.baseAmount || 0)}
                                    </td>
                                    <td className="px-6 py-4">
                                        {school.billingStatus === 'ACTIVE' && (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-medium border border-emerald-500/20">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Paid
                                            </span>
                                        )}
                                        {school.billingStatus === 'TRIAL' && (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-medium border border-blue-500/20">
                                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Trial
                                            </span>
                                        )}
                                        {(school.billingStatus === 'LOCKED' || school.billingStatus === 'GRACE') && (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/10 text-red-400 text-xs font-medium border border-red-500/20">
                                                <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> Overdue
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        {/* Mock Date */}
                                        {school.billingStatus === 'ACTIVE' ? '2 days ago' : '-'}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-500 hover:text-white">
                                            <MoreHorizontal className="w-4 h-4" />
                                        </button>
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


