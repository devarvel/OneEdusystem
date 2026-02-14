
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getRecentTransactions } from "@/actions/billing";
import { Receipt, CheckCircle, XCircle, Clock } from "lucide-react";

import connectToDatabase from "@/lib/db";
import School from "@/models/School";

export default async function TransactionsPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const session = await auth();

    const isSuperAdmin = session?.user?.role === 'SUPER_ADMIN';
    const isSchoolAdmin = session?.user?.role === 'SCHOOL_ADMIN' && session?.user?.slug === slug;

    if (!session || (!isSuperAdmin && !isSchoolAdmin)) {
        redirect(`/login?callbackUrl=/${slug}/admin/transactions`);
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

    const { data: transactions } = await getRecentTransactions(schoolId);

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-white mb-8">Transactions</h1>

            <div className="bg-white/[0.02] border border-white/10 rounded-xl overflow-hidden">
                <table className="min-w-full text-sm text-left">
                    <thead className="bg-white/5 text-gray-400 font-medium">
                        <tr>
                            <th className="px-6 py-4">Reference</th>
                            <th className="px-6 py-4">Payer</th>
                            <th className="px-6 py-4">Amount</th>
                            <th className="px-6 py-4">Category</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {transactions?.length > 0 ? (
                            transactions.map((tx: any) => (
                                <tr key={tx._id} className="hover:bg-white/5 transition-colors">
                                    <td className="px-6 py-4 text-gray-300 font-mono">{tx.reference.substring(0, 8)}...</td>
                                    <td className="px-6 py-4 text-white font-medium">{tx.payerName}</td>
                                    <td className="px-6 py-4 text-white">
                                        {new Intl.NumberFormat('en-NG', { style: 'currency', currency: tx.currency }).format(tx.amount)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="bg-white/10 px-2 py-1 rounded text-xs text-gray-300">{tx.category.replace('_', ' ')}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className={`flex items-center gap-2 ${tx.status === 'SUCCESS' ? 'text-emerald-400' :
                                                tx.status === 'FAILED' ? 'text-red-400' : 'text-yellow-400'
                                            }`}>
                                            {tx.status === 'SUCCESS' && <CheckCircle className="w-4 h-4" />}
                                            {tx.status === 'FAILED' && <XCircle className="w-4 h-4" />}
                                            {tx.status === 'PENDING' && <Clock className="w-4 h-4" />}
                                            {tx.status}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500">{new Date(tx.createdAt).toLocaleDateString()}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                    <Receipt className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                    No transaction history.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
