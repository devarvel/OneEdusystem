import { auth } from "@/auth";
import { getResultsForStudent } from "@/actions/result";
import Link from "next/link";
import { FileText, ArrowRight, Sparkles, Calendar } from "lucide-react";
import { getStudentStats } from "@/actions/dashboard";

export default async function StudentDashboardPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const session = await auth();

    if (!session) return null;

    const firstName = session.user.name?.split(' ')[0] || 'Scholar';
    const { data: results } = await getResultsForStudent(session.user.id);
    const { data: stats } = await getStudentStats(session.user.schoolId);

    const resultCount = results?.length || 0;
    const currentSession = stats?.academicYear || "N/A";
    const currentTerm = stats?.currentTerm || "N/A";

    return (
        <div className="space-y-8">
            {/* Header / Welcome */}
            <div className="bg-[#090912] p-8 rounded-2xl shadow-lg shadow-purple-900/5 border border-white/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full translate-x-1/3 -translate-y-1/3 blur-3xl opacity-50" />

                <div className="relative z-10">
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
                        Welcome back, {firstName} <span className="animate-wave text-2xl">👋</span>
                    </h1>
                    <p className="text-gray-400 max-w-lg">
                        Your academic journey continues. Check your latest performance and stay updated.
                    </p>
                </div>
            </div>

            {/* Stats / Quick Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#090912] p-6 rounded-2xl shadow-sm border border-white/5 hover:border-blue-500/30 transition-colors group">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                            <FileText size={24} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{resultCount}</div>
                    <div className="text-sm text-gray-400">Available Results</div>
                </div>

                {/* Session Info */}
                <div className="bg-[#090912] p-6 rounded-2xl shadow-sm border border-white/5 hover:border-purple-500/30 transition-colors group">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                            <Calendar size={24} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{currentSession}</div>
                    <div className="text-sm text-gray-400">Term {currentTerm}</div>
                </div>
            </div>

            {/* Recent Results Preview */}
            <div className="bg-[#090912] rounded-2xl shadow-sm border border-white/5 overflow-hidden">
                <div className="p-6 border-b border-white/5 flex items-center justify-between">
                    <h2 className="font-bold text-lg text-white">Recent Results</h2>
                    <Link href={`/${slug}/student/results`} className="text-sm text-blue-400 hover:text-blue-300 hover:underline flex items-center gap-1 transition-colors">
                        View All <ArrowRight size={14} />
                    </Link>
                </div>

                {resultCount > 0 ? (
                    <div className="p-0">
                        {results.slice(0, 3).map((r: any, i: number) => (
                            <div key={i} className="p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors flex items-center justify-between">
                                <div>
                                    <div className="font-medium text-white">{r.title}</div>
                                    <div className="text-xs text-gray-500">{r.classSession} • {r.term}</div>
                                </div>
                                <Link href={r.fileUrl} target="_blank" className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded text-xs font-medium text-gray-300 transition-colors">
                                    Download
                                </Link>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-12 text-center text-gray-500">
                        No results released yet.
                    </div>
                )}
            </div>
        </div>
    );
}
