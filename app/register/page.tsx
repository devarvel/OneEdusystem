"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, School, User, Loader2, Building, Calendar, Eye, EyeOff } from 'lucide-react';
import { registerSchool } from '@/actions/onboarding';

export default function RegisterPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        email: '',
        phone: '',
        estimatedStudents: '1-100',
        calendarType: 'TERM',
        adminName: '',
        adminEmail: '',
        password: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const updates = { ...prev, [name]: value };
            // Auto-generate slug from name if on step 1 and slug not manually edited (simple header)
            if (name === 'name' && step === 1) {
                updates.slug = value.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
            }
            return updates;
        });
    };

    const handleNext = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!formData.name || !formData.email || !formData.slug || !formData.phone) {
            setError("Please fill in all required fields.");
            return;
        }
        setStep(prev => prev + 1);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!formData.password || formData.password.length < 8) {
            setError("Password must be at least 8 characters.");
            setLoading(false);
            return;
        }

        if (!formData.adminName) {
            setError("Administrator name is required.");
            setLoading(false);
            return;
        }

        try {
            // Log payload for debugging (visible in browser console)
            console.log("Submitting Registration:", formData);

            const result = await registerSchool({
                ...formData,
                estimatedStudents: 100, // Parsing range to number placeholder
                calendarType: formData.calendarType as 'TERM' | 'SEMESTER'
            });

            if (result.success) {
                // Redirect to Login with specific message or param
                router.push('/login?registered=true&slug=' + result.slug);
            } else {
                setError(result.error || "Registration failed");
                setLoading(false);
            }
        } catch (err) {
            setError("Something went wrong");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#050510] relative overflow-hidden text-white font-sans">
            {/* Background */}
            <div className="absolute top-0 left-0 w-full h-full">
                <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[100px]" />
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
            </div>

            <div className="w-full max-w-2xl px-6 relative z-10">
                <Link href="/" className="inline-flex items-center text-sm text-gray-500 hover:text-white mb-8 transition-colors">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
                </Link>

                <div className="bg-[#090912]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 md:p-12 shadow-2xl relative">
                    {/* Progress Bar */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
                        <div
                            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                            style={{ width: step === 1 ? '50%' : '100%' }}
                        />
                    </div>

                    <div className="mb-8">
                        <span className="inline-block px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-bold tracking-wider mb-4 border border-blue-500/20">
                            STEP {step} OF 2
                        </span>
                        <h1 className="text-3xl font-bold mb-2">{step === 1 ? 'Register Your School' : 'Create Admin Account'}</h1>
                        <p className="text-gray-400">
                            {step === 1
                                ? 'Start your free term trial. No credit card required.'
                                : 'Secure your school dashboard with a strong password.'}
                        </p>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-lg text-sm mb-6">
                            {error}
                        </div>
                    )}

                    <form onSubmit={step === 1 ? handleNext : handleSubmit} className="space-y-6">

                        {step === 1 && (
                            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">School Name</label>
                                    <div className="relative">
                                        <School className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 pl-12 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-all"
                                            placeholder="Ex. Spring Valley High School"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">School Slug (ID)</label>
                                        <input
                                            type="text"
                                            name="slug"
                                            value={formData.slug}
                                            onChange={handleChange}
                                            required
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-all font-mono text-sm"
                                            placeholder="spring-valley"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">Official Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            autoComplete="email"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-all"
                                            placeholder="info@school.com"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">Phone Number</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            required
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-all"
                                            placeholder="+234..."
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">Student Count</label>
                                        <select
                                            name="estimatedStudents"
                                            value={formData.estimatedStudents}
                                            onChange={handleChange}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-blue-500 transition-all appearance-none"
                                        >
                                            <option value="1-100" className="bg-gray-900">1 - 100 Students</option>
                                            <option value="101-200" className="bg-gray-900">101 - 200 Students</option>
                                            <option value="201-500" className="bg-gray-900">201 - 500 Students</option>
                                            <option value="500+" className="bg-gray-900">500+ Students</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">Calendar System</label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setFormData(p => ({ ...p, calendarType: 'TERM' }))}
                                            className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${formData.calendarType === 'TERM' ? 'bg-blue-600/20 border-blue-500 text-white' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}
                                        >
                                            <Calendar className="w-5 h-5" />
                                            <span className="font-bold text-sm">Term System</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFormData(p => ({ ...p, calendarType: 'SEMESTER' }))}
                                            className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${formData.calendarType === 'SEMESTER' ? 'bg-blue-600/20 border-blue-500 text-white' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}
                                        >
                                            <Building className="w-5 h-5" />
                                            <span className="font-bold text-sm">Semester System</span>
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full py-4 bg-white text-black font-bold rounded-xl shadow-lg hover:bg-gray-200 transition-all flex items-center justify-center gap-2 mt-4"
                                >
                                    Continue <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">Administrator Name</label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                        <input
                                            type="text"
                                            name="adminName"
                                            value={formData.adminName}
                                            onChange={handleChange}
                                            required
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 pl-12 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 transition-all"
                                            placeholder="Principal Name"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">Admin Email (Login)</label>
                                    <input
                                        type="email"
                                        name="adminEmail"
                                        value={formData.adminEmail}
                                        onChange={handleChange}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 transition-all"
                                        placeholder="Same as school email?"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">We'll use this (or the school email) as your primary login.</p>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">Create Password</label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            required
                                            autoComplete="new-password"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 pl-14 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 transition-all pr-14"
                                            placeholder="Min. 8 characters"
                                            minLength={8}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                                        >
                                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    </div>
                                </div>

                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setStep(1)}
                                        className="px-6 py-4 bg-white/5 text-white font-bold rounded-xl hover:bg-white/10 transition-all"
                                    >
                                        Back
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-1 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
                                    >
                                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Launch School Platform'}
                                    </button>
                                </div>
                            </div>
                        )}

                    </form>
                </div>
            </div>
        </div>
    );
}
