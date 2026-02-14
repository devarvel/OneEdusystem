
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getBillingStats } from "@/actions/billing";
import { Wallet, TrendingUp, CreditCard } from "lucide-react";
import Link from "next/link";

import connectToDatabase from "@/lib/db";
import School from "@/models/School";
import BillingSettingsClient from "@/components/billing/BillingSettingsClient";

export default async function BillingPage({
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

    let schoolId = session.user.schoolId;

    if (isSuperAdmin) {
        await connectToDatabase();
        const school = await School.findOne({ slug }).select('_id');
        if (!school) {
            return <div>School not found</div>;
        }
        schoolId = school._id.toString();
    }

    const schoolDoc = await School.findById(schoolId);
    if (!schoolDoc) return <div>School not found</div>;
    // Serialize for client component
    // Serialize for client component
    const school = JSON.parse(JSON.stringify(schoolDoc));

    const { totalRevenue, count } = await getBillingStats(schoolId);

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-white mb-2">Billing & Finance</h1>
            <p className="text-gray-400 mb-8">Manage school fees, invoices, and payments.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-emerald-600/10 border border-emerald-600/20 rounded-2xl p-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full bg-emerald-600/20 flex items-center justify-center text-emerald-400">
                            <Wallet className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Total Revenue</p>
                            <h3 className="text-2xl font-bold text-white">
                                {new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(totalRevenue)}
                            </h3>
                        </div>
                    </div>
                </div>

                <div className="bg-blue-600/10 border border-blue-600/20 rounded-2xl p-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full bg-blue-600/20 flex items-center justify-center text-blue-400">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Transactions</p>
                            <h3 className="text-2xl font-bold text-white">{count}</h3>
                        </div>
                    </div>
                </div>

                {/* Subscription Status Card */}
                <div className="bg-purple-600/10 border border-purple-600/20 rounded-2xl p-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full bg-purple-600/20 flex items-center justify-center text-purple-400">
                            <CreditCard className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Subscription Status</p>
                            <h3 className="text-2xl font-bold text-white capitalize">{school.billingStatus || 'Unknown'}</h3>
                            {school.billingStatus === 'TRIAL' && (
                                <p className="text-xs text-purple-300 mt-1">
                                    Ends {new Date(school.trialEndsAt).toLocaleDateString()}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <BillingSettingsClient school={school} />

            <div className="mt-8 flex gap-4">
                <Link href={`/${slug}/admin/transactions`} className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors flex items-center gap-2 text-white">
                    <CreditCard className="w-5 h-5 text-gray-400" />
                    View Transaction History
                </Link>
                {/* Future: Create Invoice Button */}
            </div>
        </div>
    );
}
