
import React from 'react';
import connectToDatabase from '@/lib/db';
import School from '@/models/School';
import Revenue from '@/models/Revenue';

export const dynamic = 'force-dynamic';

export default async function SovereignPage() {
    await connectToDatabase();

    const schoolCount = await School.countDocuments();
    const activeSchools = await School.countDocuments({ billingStatus: 'ACTIVE' });

    // Revenue Stats
    const totalRevenueDocs = await Revenue.find({});
    let totalGross = 0;
    let totalPlatform = 0;

    totalRevenueDocs.forEach(r => {
        totalGross += r.amount;
        totalPlatform += r.platformFee;
    });

    const recentSchools = await School.find({}).sort({ createdAt: -1 }).limit(5);


    return (
        <div>
            <h1 className="text-3xl font-bold mb-8 text-white">Platform Overview</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                    <div className="text-gray-400 text-sm font-medium uppercase">Total Schools</div>
                    <div className="text-4xl font-bold text-white mt-2">{schoolCount}</div>
                    <div className="text-emerald-400 text-sm mt-2">{activeSchools} Active</div>
                </div>

                <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                    <div className="text-gray-400 text-sm font-medium uppercase">Gross Volume</div>
                    <div className="text-4xl font-bold text-white mt-2">
                        ₦{(totalGross / 100).toLocaleString()}
                    </div>
                    <div className="text-gray-500 text-sm mt-2">All time</div>
                </div>

                <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                    <div className="text-gray-400 text-sm font-medium uppercase">Net Revenue (10%)</div>
                    <div className="text-4xl font-bold text-emerald-500 mt-2">
                        ₦{(totalPlatform / 100).toLocaleString()}
                    </div>
                </div>
            </div>

            <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
                <h3 className="text-xl font-bold text-white mb-4">Recent Onboarding</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-gray-400 border-b border-gray-700 text-sm">
                                <th className="py-3">School Name</th>
                                <th className="py-3">Domain</th>
                                <th className="py-3">Plan</th>
                                <th className="py-3">Status</th>
                                <th className="py-3">Joined</th>
                            </tr>
                        </thead>
                        <tbody className="text-white text-sm">
                            {recentSchools.length > 0 ? (
                                recentSchools.map((school: any) => (
                                    <tr key={school._id.toString()} className="border-b border-gray-700 hover:bg-white/5">
                                        <td className="py-3 font-medium">{school.name}</td>
                                        <td className="py-3 text-blue-400">/{school.slug}</td>
                                        <td className="py-3 uppercase">{school.pricingTier}</td>
                                        <td className="py-3">
                                            <span className={`px-2 py-1 rounded text-xs ${school.billingStatus === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-yellow-500/10 text-yellow-500'
                                                }`}>
                                                {school.billingStatus || 'TRIAL'}
                                            </span>
                                        </td>
                                        <td className="py-3 text-gray-400">
                                            {new Date(school.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-gray-500">
                                        No schools onboarding yet.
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
