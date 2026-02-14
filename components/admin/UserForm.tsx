"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClassAdmin } from "@/actions/user";
import { Loader2, Save, X } from "lucide-react";
import Link from "next/link";
import { CLASS_FLOW } from "@/lib/constants";

interface UserFormProps {
    slug: string;
    schoolId?: string;
}

export default function UserForm({ slug, schoolId }: UserFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        assignedClasses: [] as string[]
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleClassToggle = (cls: string) => {
        setFormData(prev => {
            if (prev.assignedClasses.includes(cls)) {
                return { ...prev, assignedClasses: prev.assignedClasses.filter(c => c !== cls) };
            } else {
                return { ...prev, assignedClasses: [...prev.assignedClasses, cls] };
            }
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const result = await createClassAdmin({ ...formData, schoolId });
            if (result.success) {
                router.push(`/${slug}/admin/users`);
                router.refresh();
            } else {
                setError(result.error || "Failed to create user");
            }
        } catch (err) {
            setError("An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto bg-white/[0.02] border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-white">Class Admin Details</h2>
                <Link href={`/${slug}/admin/users`} className="text-gray-400 hover:text-white transition-colors">
                    <X className="w-6 h-6" />
                </Link>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">First Name <span className="text-red-500">*</span></label>
                    <input
                        required
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                        placeholder="e.g. Sarah"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Last Name <span className="text-red-500">*</span></label>
                    <input
                        required
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                        placeholder="e.g. Connor"
                    />
                </div>

                <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium text-gray-400">Email Address <span className="text-red-500">*</span></label>
                    <input
                        required
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                        placeholder="sarah@school.com"
                    />
                </div>

                <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium text-gray-400">Password <span className="text-red-500">*</span></label>
                    <input
                        required
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                        placeholder="••••••••"
                        minLength={6}
                    />
                </div>

                <div className="space-y-4 md:col-span-2">
                    <label className="text-sm font-medium text-gray-400">Assigned Classes</label>
                    <div className="grid grid-cols-3 gap-3">
                        {CLASS_FLOW.map((cls) => (
                            <button
                                key={cls}
                                type="button"
                                onClick={() => handleClassToggle(cls)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${formData.assignedClasses.includes(cls)
                                    ? "bg-blue-600 border-blue-600 text-white"
                                    : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10"
                                    }`}
                            >
                                {cls}
                            </button>
                        ))}
                    </div>
                    <p className="text-xs text-gray-500">
                        Select the classes this admin is responsible for.
                    </p>
                </div>
            </div>

            <div className="mt-8 flex justify-end gap-4">
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="px-6 py-2.5 rounded-lg border border-white/10 text-gray-300 hover:bg-white/5 transition-colors font-medium"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-lg shadow-blue-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Save className="w-4 h-4 mr-2" />
                            Create Admin
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}
