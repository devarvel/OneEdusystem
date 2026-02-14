"use client";

import { useState, useEffect } from "react";
import { getPromotionList, promoteStudents } from "@/actions/promotion";
import { CLASS_FLOW } from "@/lib/constants";
import { Sparkles, CheckSquare, Square, Loader2, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

export default function PromotionsClient({ slug, schoolId }: { slug: string, schoolId: string }) {
    const [currentClass, setCurrentClass] = useState(CLASS_FLOW[0]);
    const [students, setStudents] = useState<any[]>([]);
    const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [promoting, setPromoting] = useState(false);
    const router = useRouter();

    const nextClassIndex = CLASS_FLOW.indexOf(currentClass) + 1;
    const nextClass = nextClassIndex < CLASS_FLOW.length ? CLASS_FLOW[nextClassIndex] : 'GRADUATED';

    useEffect(() => {
        loadStudents();
    }, [currentClass]);

    async function loadStudents() {
        setLoading(true);
        const res = await getPromotionList(schoolId, currentClass);
        if (res.success) {
            setStudents(res.data);
            // Default select all? Or none. Let's select all 'READY' if using status, or none.
            // Select all for convenience
            setSelectedStudents(res.data.map((s: any) => s._id));
        }
        setLoading(false);
    }

    const toggleSelect = (id: string) => {
        if (selectedStudents.includes(id)) {
            setSelectedStudents(prev => prev.filter(x => x !== id));
        } else {
            setSelectedStudents(prev => [...prev, id]);
        }
    };

    const handlePromote = async () => {
        if (!confirm(`Are you sure you want to promote ${selectedStudents.length} students to ${nextClass}?`)) return;

        setPromoting(true);
        const res = await promoteStudents(selectedStudents, nextClass);
        if (res.success) {
            alert("Promotion Successful!");
            loadStudents(); // Reload list (they should disappear)
            router.refresh();
        } else {
            alert("Failed");
        }
        setPromoting(false);
    };

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-white mb-2">Promotions Manager</h1>
            <p className="text-gray-400 mb-8">Transition students to the next academic level.</p>

            <div className="flex items-center gap-4 mb-8 bg-white/5 p-4 rounded-xl border border-white/10">
                <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-400 mb-1">Current Class</label>
                    <select
                        value={currentClass}
                        onChange={(e) => setCurrentClass(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-white"
                    >
                        {CLASS_FLOW.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                <div className="flex items-center justify-center pt-5">
                    <ArrowRight className="w-6 h-6 text-gray-500" />
                </div>
                <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-400 mb-1">Promote To</label>
                    <div className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-emerald-400 font-bold">
                        {nextClass}
                    </div>
                </div>
            </div>

            <div className="bg-white/[0.02] border border-white/10 rounded-xl overflow-hidden mb-6">
                <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => {
                                if (selectedStudents.length === students.length) setSelectedStudents([]);
                                else setSelectedStudents(students.map(s => s._id));
                            }}
                            className="text-sm text-gray-400 hover:text-white"
                        >
                            {selectedStudents.length === students.length ? 'Deselect All' : 'Select All'}
                        </button>
                        <span className="text-sm text-gray-500">
                            ({selectedStudents.length} selected)
                        </span>
                    </div>
                </div>

                {loading ? (
                    <div className="p-12 flex justify-center">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                    </div>
                ) : (
                    <div className="max-h-[500px] overflow-y-auto divide-y divide-white/5">
                        {students.length > 0 ? (
                            students.map(student => (
                                <div
                                    key={student._id}
                                    onClick={() => toggleSelect(student._id)}
                                    className={`p-4 flex items-center gap-4 cursor-pointer hover:bg-white/5 transition-colors ${selectedStudents.includes(student._id) ? 'bg-blue-500/10' : ''
                                        }`}
                                >
                                    <div className={selectedStudents.includes(student._id) ? 'text-blue-400' : 'text-gray-600'}>
                                        {selectedStudents.includes(student._id) ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                                    </div>
                                    <div>
                                        <p className="font-medium text-white">{student.lastName} {student.firstName}</p>
                                        <p className="text-xs text-gray-500">{student.admissionNo}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-12 text-center text-gray-500">
                                No students found in {currentClass}.
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="flex justify-end">
                <button
                    onClick={handlePromote}
                    disabled={promoting || selectedStudents.length === 0}
                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-xl font-bold shadow-lg shadow-purple-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    {promoting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                    Promote Selected
                </button>
            </div>
        </div>
    );
}
