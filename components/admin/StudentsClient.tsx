"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Trash2, User, Key } from "lucide-react";
import { softDeleteStudent } from "@/actions/student";
import { useRouter } from "next/navigation";

interface Student {
    _id: string;
    firstName: string;
    lastName: string;
    email?: string;
    admissionNo: string;
    currentClass: string;
    status?: string;
}

interface StudentsClientProps {
    initialStudents: Student[];
    slug: string;
}

export default function StudentsClient({ initialStudents, slug }: StudentsClientProps) {
    const [students, setStudents] = useState(initialStudents);
    const [searchTerm, setSearchTerm] = useState("");
    const router = useRouter();

    const [resetState, setResetState] = useState<{
        isOpen: boolean;
        studentId: string;
        studentName: string;
        newPassword: string;
        loading: boolean;
        error: string;
    }>({
        isOpen: false,
        studentId: "",
        studentName: "",
        newPassword: "",
        loading: false,
        error: ""
    });

    const openResetModal = (student: Student) => {
        setResetState({
            isOpen: true,
            studentId: student._id,
            studentName: `${student.firstName} ${student.lastName}`,
            newPassword: "",
            loading: false,
            error: ""
        });
    };

    const handlePasswordReset = async () => {
        if (!resetState.newPassword) return;

        setResetState(prev => ({ ...prev, loading: true, error: "" }));

        const { updateStudent } = await import("@/actions/student");
        const result = await updateStudent(resetState.studentId, { password: resetState.newPassword });

        if (result.success) {
            setResetState(prev => ({ ...prev, isOpen: false }));
            alert("Password updated successfully");
            router.refresh();
        } else {
            setResetState(prev => ({ ...prev, loading: false, error: result.error || "Failed to update password" }));
        }
    };

    const filteredStudents = students.filter(student =>
        student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.admissionNo.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this student?")) return;

        const result = await softDeleteStudent(id);
        if (result.success) {
            setStudents(prev => prev.filter(s => s._id !== id));
            router.refresh(); // Sync server state
        } else {
            alert("Failed to delete student");
        }
    };

    return (
        <div className="p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Student Directory</h1>
                    <p className="text-gray-400">Manage all student records and admissions.</p>
                </div>
                <Link
                    href={`/${slug}/admin/students/new`}
                    className="flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-lg shadow-blue-600/20"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    New Student
                </Link>
            </div>

            {/* Search/Filter Bar */}
            <div className="mb-6 flex gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                        type="text"
                        placeholder="Search by name or admission no..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50 transition-colors"
                    />
                </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.02] backdrop-blur-sm overflow-hidden">
                <table className="min-w-full divide-y divide-white/10">
                    <thead className="bg-white/5">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                Student Name
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                Admission No
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                Class
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 bg-transparent">
                        {filteredStudents.length > 0 ? (
                            filteredStudents.map((student) => (
                                <tr key={student._id} className="hover:bg-white/[0.02] transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center text-blue-400 mr-3 border border-white/5">
                                                <User className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium text-white">
                                                    {student.lastName} {student.firstName}
                                                </div>
                                                <div className="text-xs text-gray-500">{student.email || 'No email'}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-300 font-mono">{student.admissionNo}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/5 text-gray-300 border border-white/10">
                                            {student.currentClass}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                            Active
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button
                                            onClick={() => openResetModal(student)}
                                            className="text-gray-500 hover:text-blue-400 transition-colors p-2 hover:bg-white/5 rounded-lg mr-2"
                                            title="Reset Password"
                                        >
                                            <Key className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(student._id)}
                                            className="text-gray-500 hover:text-red-400 transition-colors p-2 hover:bg-white/5 rounded-lg"
                                            title="Delete Student"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                    <div className="flex flex-col items-center justify-center">
                                        <User className="w-12 h-12 text-gray-700 mb-3" />
                                        <p className="text-lg font-medium text-gray-400">No students found</p>
                                        <p className="text-sm text-gray-600">Get started by adding a new student.</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Password Reset Modal */}
            {resetState.isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-[#090912] border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-2">Reset Password</h3>
                        <p className="text-gray-400 mb-6">
                            Set a new password for <span className="text-blue-400">{resetState.studentName}</span>.
                        </p>

                        {resetState.error && (
                            <p className="mb-4 text-sm text-red-400 bg-red-500/10 p-2 rounded border border-red-500/20">
                                {resetState.error}
                            </p>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">New Password</label>
                                <input
                                    type="text"
                                    value={resetState.newPassword}
                                    onChange={(e) => setResetState(prev => ({ ...prev, newPassword: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50"
                                    placeholder="Enter new password"
                                />
                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    onClick={() => setResetState(prev => ({ ...prev, isOpen: false }))}
                                    className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handlePasswordReset}
                                    disabled={resetState.loading || !resetState.newPassword}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {resetState.loading ? "Saving..." : "Save Password"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
