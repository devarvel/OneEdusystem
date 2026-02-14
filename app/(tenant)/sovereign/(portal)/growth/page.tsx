import { auth } from "@/auth";
import { getGrowthStats } from "@/actions/sovereign-growth";
import { TrendingUp, Users, Calendar } from "lucide-react";

export default async function SovereignGrowthPage() {
    const { data: stats } = await getGrowthStats();

    if (!stats) return <div>Loading...</div>;

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Growth Analytics</h1>
                    <p className="text-gray-400">Platform adoption and school acquisition metrics.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-[#090912] border border-white/5 rounded-2xl relative overflow-hidden">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500">
                            <Users className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-gray-400 text-xs font-medium uppercase">Total Schools Onboarded</p>
                            <p className="text-3xl font-bold text-white">{stats.totalSchools}</p>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-[#090912] border border-white/5 rounded-2xl relative overflow-hidden">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-purple-500/10 rounded-xl text-purple-500">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-gray-400 text-xs font-medium uppercase">Growth Rate (MoM)</p>
                            <p className="text-3xl font-bold text-white">+15%</p> {/* Mock calculation */}
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-[#090912] border border-white/5 rounded-2xl overflow-hidden p-6">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-gray-500" />
                    School Signups (Last 6 Months)
                </h3>

                <div className="flex items-end gap-4 h-64 w-full">
                    {stats.monthlyGrowth?.map((item: any) => (
                        <div key={item._id} className="flex-1 flex flex-col items-center justify-end h-full gap-2">
                            <div className="text-white font-bold">{item.count}</div>
                            <div
                                className="w-full bg-blue-600 rounded-t-lg opacity-80 hover:opacity-100 transition-opacity"
                                style={{ height: `${(item.count / (stats.totalSchools || 1)) * 300}px`, minHeight: '20px' }}
                            />
                            <div className="text-xs text-gray-500 font-mono">{monthNames[item._id - 1]}</div>
                        </div>
                    ))}
                    {(!stats.monthlyGrowth || stats.monthlyGrowth.length === 0) && (
                        <div className="w-full h-full flex items-center justify-center text-gray-500">
                            No sufficient data yet.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
