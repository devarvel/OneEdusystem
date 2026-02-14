import ResultCard from "@/components/student/ResultCard";
import { getResultsForStudent } from "@/actions/result";
import { auth } from "@/auth";
import { FileText } from "lucide-react";

export default async function StudentResultsPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const session = await auth();

    if (!session) return null; // Layout handles auth

    const { success, data: results } = await getResultsForStudent(session.user.id);

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Academic Results</h1>
                <p className="text-gray-400">Access and download your termly performance reports.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {results && results.length > 0 ? (
                    results.map((result: any) => (
                        <ResultCard key={result._id} result={result} />
                    ))
                ) : (
                    <div className="col-span-full py-20 bg-[#090912] border border-dashed border-white/10 rounded-3xl flex flex-col items-center justify-center text-center shadow-lg shadow-black/20">
                        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                            <FileText className="w-8 h-8 text-gray-600" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">No Results Yet</h3>
                        <p className="text-gray-500 max-w-sm">
                            Your results will appear here once they are published by the school administration.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
