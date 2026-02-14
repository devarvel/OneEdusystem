"use client";

import { useState, useEffect } from "react";
import { getBroadsheet, uploadResult, getAllowedClasses, getAdminResultFiles, deleteResult } from "@/actions/result";
import { CLASS_FLOW, TERM_FLOW } from "@/lib/constants";
import { Download, FileSpreadsheet, Loader2, Search, Upload, X, Trash2, FileText, Lock, Unlock } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ResultsClient({ slug, schoolId }: { slug: string, schoolId: string }) {
    const router = useRouter();
    const [selectedClass, setSelectedClass] = useState("");
    const [allowedClasses, setAllowedClasses] = useState<string[]>([]);
    const [selectedTerm, setSelectedTerm] = useState("First Term");
    const [selectedSession, setSelectedSession] = useState("2024/2025");

    const [broadsheet, setBroadsheet] = useState<any[]>([]);
    const [files, setFiles] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [subjects, setSubjects] = useState<string[]>([]);
    const [activeTab, setActiveTab] = useState<'broadsheet' | 'files'>('broadsheet');

    // Upload State
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [uploadLoading, setUploadLoading] = useState(false);
    const [uploadError, setUploadError] = useState("");

    useEffect(() => {
        // Fetch allowed classes first
        async function init() {
            const res = await getAllowedClasses();
            if (res.success && res.data.length > 0) {
                setAllowedClasses(res.data);
                setSelectedClass(res.data[0]); // Default to first allowed
            } else {
                setAllowedClasses([]);
            }
        }
        init();
    }, []);

    useEffect(() => {
        if (selectedClass) {
            fetchData();
        }
    }, [selectedClass, selectedTerm, selectedSession, activeTab]);

    async function fetchData() {
        setLoading(true);

        if (activeTab === 'broadsheet') {
            const res = await getBroadsheet(schoolId, selectedClass, selectedSession, selectedTerm);
            if (res.success && res.data) {
                setBroadsheet(res.data);
                const allSubjects = new Set<string>();
                res.data.forEach((row: any) => {
                    Object.keys(row.results).forEach(s => allSubjects.add(s));
                });
                setSubjects(Array.from(allSubjects).sort());
            } else {
                setBroadsheet([]);
            }
        } else {
            const res = await getAdminResultFiles(schoolId, selectedClass, selectedSession, selectedTerm);
            if (res.success && res.data) {
                setFiles(res.data);
            } else {
                setFiles([]);
            }
        }
        setLoading(false);
    }

    async function handleDelete(id: string) {
        if (!confirm("Are you sure you want to delete this result? This action cannot be undone.")) return;

        const res = await deleteResult(id);
        if (res.success) {
            alert("Result deleted successfully");
            fetchData();
        } else {
            alert(res.error || "Failed to delete");
        }
    }

    async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setUploadLoading(true);
        setUploadError("");

        const formData = new FormData(e.currentTarget);
        // Append context from state
        formData.append("session", selectedSession);
        formData.append("term", selectedTerm);

        // Client-side studentId check
        if (!formData.get("studentId")) {
            setUploadError("Please select a student");
            setUploadLoading(false);
            return;
        }

        const res = await uploadResult(formData);

        if (res.success) {
            setShowUploadModal(false);
            alert("Result uploaded successfully!");
            fetchData(); // Refresh list
        } else {
            setUploadError(res.error || "Upload failed");
        }
        setUploadLoading(false);
    }

    if (allowedClasses.length === 0 && !loading) {
        // Maybe initializing or actually no classes
        // Render loading state or access denied if verified
        // For now, let's just return a loader until initialized or if empty
        // Actually, better to render UI but empty dropdown
    }

    return (
        <div className="p-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Results Broadsheet</h1>
                    <p className="text-gray-400">View and analyze Class performance.</p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => setShowUploadModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors shadow-lg shadow-blue-600/20"
                    >
                        <Upload className="w-4 h-4" />
                        Upload Result
                    </button>

                    <select
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                        className="bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-white text-sm [&>option]:bg-[#090912]"
                    >
                        {allowedClasses.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>

                    <select
                        value={selectedTerm}
                        onChange={(e) => setSelectedTerm(e.target.value)}
                        className="bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-white text-sm [&>option]:bg-[#090912]"
                    >
                        {TERM_FLOW.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 mb-6 border-b border-white/10">
                <button
                    onClick={() => setActiveTab('broadsheet')}
                    className={`pb-2 px-1 text-sm font-medium transition-colors relative ${activeTab === 'broadsheet' ? 'text-blue-400' : 'text-gray-400 hover:text-white'}`}
                >
                    Broadsheet View
                    {activeTab === 'broadsheet' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-400 rounded-t-full" />}
                </button>
                <button
                    onClick={() => setActiveTab('files')}
                    className={`pb-2 px-1 text-sm font-medium transition-colors relative ${activeTab === 'files' ? 'text-blue-400' : 'text-gray-400 hover:text-white'}`}
                >
                    Manage Files
                    {activeTab === 'files' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-400 rounded-t-full" />}
                </button>
            </div>

            <div className="bg-white/[0.02] border border-white/10 rounded-xl overflow-hidden overflow-x-auto min-h-[400px]">
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                    </div>
                ) : activeTab === 'broadsheet' ? (
                    broadsheet.length > 0 ? (
                        <table className="min-w-full text-sm text-left whitespace-nowrap">
                            <thead className="bg-white/5 text-gray-400 font-medium">
                                <tr>
                                    <th className="px-4 py-3 sticky left-0 bg-[#090912] z-10">Student Name</th>
                                    <th className="px-4 py-3 sticky left-[150px] bg-[#090912] z-10 border-r border-white/5">Adm No</th>
                                    {subjects.map(sub => (
                                        <th key={sub} className="px-4 py-3 text-center border-l border-white/5 capitalize text-xs">
                                            {sub}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {broadsheet.map((row) => (
                                    <tr key={row.student.id} className="hover:bg-white/5 transition-colors">
                                        <td className="px-4 py-3 font-medium text-white sticky left-0 bg-[#090912] group-hover:bg-[#111]">{row.student.name}</td>
                                        <td className="px-4 py-3 text-gray-500 sticky left-[150px] bg-[#090912] border-r border-white/5">{row.student.admissionNo}</td>
                                        {subjects.map(sub => {
                                            const res = row.results[sub];
                                            return (
                                                <td key={sub} className="px-4 py-3 text-center border-l border-white/5">
                                                    {res ? (
                                                        <div className="flex flex-col">
                                                            <span className={`font-bold ${res.total >= 70 ? 'text-emerald-400' :
                                                                res.total >= 50 ? 'text-blue-400' :
                                                                    'text-red-400'
                                                                }`}>{res.total}</span>
                                                            <span className="text-[10px] text-gray-600">{res.grade}</span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-gray-700">-</span>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                            <p>No broadsheet results found for {selectedClass} - {selectedTerm}</p>
                        </div>
                    )
                ) : (
                    // Files View
                    files.length > 0 ? (
                        <table className="min-w-full text-sm text-left whitespace-nowrap">
                            <thead className="bg-white/5 text-gray-400 font-medium">
                                <tr>
                                    <th className="px-6 py-3">Student</th>
                                    <th className="px-6 py-3">Title</th>
                                    <th className="px-6 py-3">Access Token</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {files.map((file) => (
                                    <tr key={file._id} className="hover:bg-white/5 transition-colors">
                                        <td className="px-6 py-3">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-white">
                                                    {file.studentId?.lastName} {file.studentId?.firstName}
                                                </span>
                                                <span className="text-xs text-gray-500">{file.studentId?.admissionNo}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-3 text-gray-300">{file.title}</td>
                                        <td className="px-6 py-3">
                                            <span className="font-mono text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded border border-emerald-400/20">
                                                {file.accessToken || 'N/A'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3">
                                            {file.isPaid ? (
                                                <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-blue-500/10 text-blue-400 text-xs border border-blue-500/20">
                                                    <Unlock className="w-3 h-3" /> Unlocked
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-red-500/10 text-red-400 text-xs border border-red-500/20">
                                                    <Lock className="w-3 h-3" /> Locked
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <button
                                                onClick={() => handleDelete(file._id)}
                                                className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                            <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-3">
                                <FileText className="w-6 h-6 text-gray-600" />
                            </div>
                            <p>No result files uploaded for this class/term.</p>
                        </div>
                    )
                )}
            </div>

            {/* Upload Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <form onSubmit={handleUpload} className="bg-[#090912] border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-white">Upload Result (PDF/Word)</h3>
                            <button type="button" onClick={() => setShowUploadModal(false)} className="text-gray-500 hover:text-white transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {uploadError && (
                            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                                {uploadError}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Select Student</label>
                                <select name="studentId" required className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white [&>option]:bg-[#090912]">
                                    <option value="">-- Choose Student --</option>
                                    {broadsheet.map(row => (
                                        <option key={row.student.id} value={row.student.id}>
                                            {row.student.name} ({row.student.admissionNo})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Result Title</label>
                                <input name="title" required placeholder="e.g. First Term Report Card" className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">File (PDF/Word, Max 5MB)</label>
                                <input
                                    type="file"
                                    name="file"
                                    required
                                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                    className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-600/10 file:text-blue-400 hover:file:bg-blue-600/20"
                                />
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowUploadModal(false)}
                                    className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploadLoading}
                                    className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                                >
                                    {uploadLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                                    Upload
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
