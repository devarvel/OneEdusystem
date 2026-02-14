"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createStudent } from "@/actions/student";
import { Loader2, Save, X } from "lucide-react";
import Link from "next/link";
import { CLASS_FLOW } from "@/lib/constants";

interface StudentFormProps {
    slug: string;
    assignedClasses?: string[];
}

export default function StudentForm({ slug, assignedClasses }: StudentFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        otherNames: "",
        email: "",
        admissionNo: "",
        currentClass: "",
        classArm: ""
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const result = await createStudent(formData);
            if (result.success) {
                router.push(`/${slug}/admin/students`);
                router.refresh();
            } else {
                setError(result.error || "Failed to create student");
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
                <h2 className="text-xl font-bold text-white">Student Details</h2>
                <Link href={`/${slug}/admin/students`} className="text-gray-400 hover:text-white transition-colors">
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
                        placeholder="e.g. John"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Surname <span className="text-red-500">*</span></label>
                    <input
                        required
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                        placeholder="e.g. Doe"
                    />
                </div>

                <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium text-gray-400">Other Names</label>
                    <input
                        name="otherNames"
                        value={formData.otherNames}
                        onChange={handleChange}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                        placeholder="e.g. Middle Name"
                    />
                </div>

                <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium text-gray-400">Email Address <span className="text-gray-500 font-normal">(Optional for OTP)</span></label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                        placeholder="parent@example.com"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Admission Number <span className="text-red-500">*</span></label>
                    <input
                        required
                        name="admissionNo"
                        value={formData.admissionNo}
                        onChange={handleChange}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                        placeholder="e.g. 2024/001"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Class <span className="text-red-500">*</span></label>
                    <select
                        required
                        name="currentClass"
                        value={formData.currentClass}
                        onChange={handleChange}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors [&>option]:bg-[#090912]"
                    >
                        <option value="">Select Class</option>
                        {(assignedClasses && assignedClasses.length > 0 ?
                            CLASS_FLOW.filter(cls => assignedClasses.includes(cls)) :
                            CLASS_FLOW
                        ).map((cls: string) => (
                            <option key={cls} value={cls}>{cls}</option>
                        ))}
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Arm/Division</label>
                    <input
                        name="classArm"
                        value={formData.classArm}
                        onChange={handleChange}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                        placeholder="e.g. A, Gold, Blue"
                    />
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
                            Save Student
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}
