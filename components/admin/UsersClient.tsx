"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Trash2, Shield, UserCog, Edit, Key } from "lucide-react";
import { deleteClassAdmin } from "@/actions/user";
import { useRouter } from "next/navigation";

interface ClassAdmin {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    assignedClasses: string[];
    isActive: boolean;
}

interface UsersClientProps {
    initialUsers: ClassAdmin[];
    slug: string;
}

export default function UsersClient({ initialUsers, slug }: UsersClientProps) {
    const [users, setUsers] = useState(initialUsers);
    const [searchTerm, setSearchTerm] = useState("");
    const router = useRouter();

    const filteredUsers = users.filter(user =>
        user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this admin? They will lose access immediately.")) return;

        const result = await deleteClassAdmin(id);
        if (result.success) {
            setUsers(prev => prev.filter(u => u._id !== id));
            router.refresh();
        } else {
            alert("Failed to delete user");
        }
    };

    const [showResetModal, setShowResetModal] = useState(false);
    const [selectedAdmin, setSelectedAdmin] = useState<ClassAdmin | null>(null);
    const [newPassword, setNewPassword] = useState("");
    const [resetLoading, setResetLoading] = useState(false);

    const openResetModal = (admin: ClassAdmin) => {
        setSelectedAdmin(admin);
        setNewPassword("");
        setShowResetModal(true);
    };

    const handlePasswordReset = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedAdmin || !newPassword) return;

        setResetLoading(true);
        try {
            // Dynamically import to avoid server/client issues if action not fully compatible (standard practice ref)
            const { updateClassAdmin } = await import("@/actions/user");

            const result = await updateClassAdmin(selectedAdmin._id, { password: newPassword });

            if (result.success) {
                alert("Password updated successfully!");
                setShowResetModal(false);
                setSelectedAdmin(null);
                setNewPassword("");
            } else {
                alert(result.error || "Failed to update password");
            }
        } catch (error) {
            console.error("Reset error:", error);
            alert("An error occurred");
        } finally {
            setResetLoading(false);
        }
    };

    return (
        <div className="p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Class Admins</h1>
                    <p className="text-gray-400">Manage staff access and class assignments.</p>
                </div>
                <Link
                    href={`/${slug}/admin/users/new`}
                    className="flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-lg shadow-blue-600/20"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    New Staff
                </Link>
            </div>

            {/* Search/Filter Bar */}
            <div className="mb-6 flex gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                        type="text"
                        placeholder="Search by name or email..."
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
                                Staff Name
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                Assigned Classes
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
                        {filteredUsers.length > 0 ? (
                            filteredUsers.map((user) => (
                                <tr key={user._id} className="hover:bg-white/[0.02] transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center text-indigo-400 mr-3 border border-white/5">
                                                <UserCog className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium text-white">
                                                    {user.firstName} {user.lastName}
                                                </div>
                                                <div className="text-xs text-gray-500">{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex flex-wrap gap-1">
                                            {user.assignedClasses && user.assignedClasses.length > 0 ? (
                                                user.assignedClasses.map(cls => (
                                                    <span key={cls} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-white/5 text-gray-300 border border-white/10">
                                                        {cls}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-xs text-gray-500 italic">No classes assigned</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${user.isActive
                                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                            : "bg-red-500/10 text-red-400 border-red-500/20"
                                            }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? "bg-emerald-400" : "bg-red-400"}`} />
                                            {user.isActive ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => openResetModal(user)}
                                                className="text-gray-500 hover:text-blue-400 transition-colors p-2 hover:bg-white/5 rounded-lg"
                                                title="Reset Password"
                                            >
                                                <Key className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(user._id)}
                                                className="text-gray-500 hover:text-red-400 transition-colors p-2 hover:bg-white/5 rounded-lg"
                                                title="Delete User"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                                    <div className="flex flex-col items-center justify-center">
                                        <Shield className="w-12 h-12 text-gray-700 mb-3" />
                                        <p className="text-lg font-medium text-gray-400">No staff found</p>
                                        <p className="text-sm text-gray-600">Add a Class Admin to get started.</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Password Reset Modal */}
            {showResetModal && selectedAdmin && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-[#090912] border border-white/10 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
                        <h3 className="text-lg font-bold text-white mb-4">Reset Password</h3>
                        <p className="text-gray-400 text-sm mb-6">
                            Enter a new password for <span className="text-white font-medium">{selectedAdmin.firstName}</span>.
                        </p>

                        <form onSubmit={handlePasswordReset}>
                            <div className="mb-6">
                                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                                    New Password
                                </label>
                                <input
                                    type="text"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
                                    placeholder="e.g. secret123"
                                    autoFocus
                                />
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowResetModal(false);
                                        setSelectedAdmin(null);
                                    }}
                                    className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={!newPassword || resetLoading}
                                    className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {resetLoading ? 'Saving...' : 'Save Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
