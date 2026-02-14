import { auth } from "@/auth";
import { getGlobalAcademicStats } from "@/actions/sovereign-intelligence";
import { BrainCircuit, BookOpen, GraduationCap, TrendingUp, BarChart3 } from "lucide-react";

export default async function SovereignIntelligencePage() {
    const session = await auth();
    const { data: stats } = await getGlobalAcademicStats();

    if (!stats) return <div>Loading...</div>;

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Academic Intelligence</h1>
                    <p className="text-gray-400">Global performance metrics and curriculum analytics.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-[#090912] border border-white/5 rounded-2xl relative overflow-hidden">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-purple-500/10 rounded-xl text-purple-500">
                            <BookOpen className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-gray-400 text-xs font-medium uppercase">Total Results Processed</p>
                            <p className="text-2xl font-bold text-white">{stats.totalResults?.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-[#090912] border border-white/5 rounded-2xl relative overflow-hidden">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500">
                            <GraduationCap className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-gray-400 text-xs font-medium uppercase">Global Avg. Score</p>
                            <p className="text-2xl font-bold text-white">{stats.globalAvg?.toFixed(1)}%</p>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-[#090912] border border-white/5 rounded-2xl relative overflow-hidden">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500">
                            <BrainCircuit className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-gray-400 text-xs font-medium uppercase">AI Insights</p>
                            <p className="text-2xl font-bold text-white">Active</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-[#090912] border border-white/5 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-white/5">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-purple-400" />
                        Top Performing Subjects (Global)
                    </h3>
                </div>
                <div className="p-6">
                    <div className="space-y-6">
                        {stats.subjectPerformance?.map((subject: any, i: number) => (
                            <div key={subject._id} className="relative">
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-white font-medium">{subject._id}</span>
                                    <span className="text-emerald-400 font-bold">{subject.avgScore?.toFixed(1)}%</span>
                                </div>
                                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                                        style={{ width: `${Math.min(subject.avgScore, 100)}%` }}
                                    />
                                </div>
                                <p className="text-xs text-gray-500 mt-1">{subject.count} records analyzed</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
