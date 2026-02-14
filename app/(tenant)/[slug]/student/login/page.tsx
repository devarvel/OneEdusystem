
"use client";

import { useState } from 'react';
import { sendStudentOtp } from '@/actions/student-auth';
import { signIn } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import { GraduationCap, Lock, ArrowRight, ShieldCheck, Mail } from 'lucide-react';

export default function StudentLoginPage() {
    const params = useParams();
    const router = useRouter();
    const slug = params?.slug as string;

    const [authMode, setAuthMode] = useState<'PASSWORD' | 'OTP'>('PASSWORD');
    const [admissionNo, setAdmissionNo] = useState('');
    const [password, setPassword] = useState(''); // Can be Password or OTP
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [maskedEmail, setMaskedEmail] = useState('');
    const [otpSent, setOtpSent] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const result = await signIn('credentials', {
                email: `student:${admissionNo}`,
                password: password,
                slug: slug,
                redirect: false
            });

            if (result?.error) {
                setError(authMode === 'PASSWORD' ? "Invalid credentials" : "Invalid code");
                setLoading(false);
            } else {
                router.push(`/${slug}/student/dashboard`);
            }
        } catch (err) {
            setError("Login failed");
            setLoading(false);
        }
    };

    const handleSendOtp = async () => {
        if (!admissionNo) {
            setError("Enter admission number first");
            return;
        }
        setLoading(true);
        setError('');

        const res = await sendStudentOtp(slug, admissionNo);

        setLoading(false);
        if (res.success) {
            setMaskedEmail(res.email ? res.email.replace(/(.{2})(.*)(?=@)/, (gp1, gp2, gp3) => gp2 + "***") : '***');
            setOtpSent(true);
            setAuthMode('OTP');
        } else {
            setError(res.error || 'Failed to send OTP');
        }
    };

    return (
        <div className="min-h-screen bg-[#050510] flex flex-col md:flex-row font-sans text-white selection:bg-purple-500 selection:text-white">
            {/* Left Side - Visual / Branding */}
            <div className="hidden md:flex md:w-1/2 bg-[#090912] items-center justify-center p-12 relative overflow-hidden border-r border-white/5">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 to-purple-900/40 opacity-50" />
                <div className="absolute top-0 left-0 w-full h-full opacity-20"
                    style={{ backgroundImage: 'url("/patterns/grid.svg")' }} />

                <div className="relative z-10 max-w-lg text-white">
                    <div className="w-16 h-16 bg-white/5 backdrop-blur-md rounded-2xl flex items-center justify-center mb-8 border border-white/10 shadow-2xl shadow-blue-900/20">
                        <GraduationCap className="w-8 h-8 text-blue-400" />
                    </div>
                    <h1 className="text-4xl font-bold mb-6 leading-tight tracking-tight">Your Academic Journey, <br />Securely Managed.</h1>
                    <p className="text-gray-400 text-lg mb-8 leading-relaxed">
                        Access your results, track your performance, and stay connected with your school.
                        Secure, fast, and reliable.
                    </p>

                    <div className="flex items-center gap-4 text-sm font-medium text-gray-400">
                        <div className="flex items-center gap-2 text-blue-400">
                            <ShieldCheck className="w-5 h-5" />
                            <span>Secure Access</span>
                        </div>
                        <div className="w-1 h-1 rounded-full bg-gray-600" />
                        <div>Encrypted Data</div>
                    </div>
                </div>

                {/* Decorative Circles */}
                <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-purple-600/20 rounded-full blur-[100px]" />
                <div className="absolute -top-24 -left-24 w-64 h-64 bg-blue-600/20 rounded-full blur-[100px]" />
            </div>

            {/* Right Side - Form */}
            <div className="flex-1 flex items-center justify-center p-8 bg-[#050510]">
                <div className="w-full max-w-sm">
                    <div className="mb-10 text-center md:text-left">
                        <h2 className="text-2xl font-bold text-white mb-2">Student Portal</h2>
                        <p className="text-gray-400">Enter your details to access your dashboard.</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-3">
                            <div className="mt-0.5 text-red-400"><ShieldCheck className="w-4 h-4" /></div>
                            <p className="text-sm text-red-400 font-medium">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Admission Number</label>
                            <input
                                type="text"
                                value={admissionNo}
                                onChange={(e) => setAdmissionNo(e.target.value)}
                                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all outline-none text-white placeholder:text-gray-600"
                                placeholder="e.g. SMS/2024/001"
                                required
                            />
                        </div>

                        {authMode === 'PASSWORD' ? (
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="block text-sm font-medium text-gray-400">Password</label>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setAuthMode('OTP');
                                            setOtpSent(false); // Reset to allow them to request code
                                        }}
                                        className="text-xs font-medium text-blue-400 hover:text-blue-300 hover:underline transition-colors"
                                    >
                                        Use Access Code instead
                                    </button>
                                </div>
                                <div className="relative">
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all outline-none text-white placeholder:text-gray-600"
                                        placeholder="••••••••"
                                        required
                                    />
                                    <Lock className="absolute right-4 top-3.5 w-5 h-5 text-gray-600 pointer-events-none" />
                                </div>
                            </div>
                        ) : (
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="block text-sm font-medium text-gray-400">Access Code (OTP)</label>
                                    <button
                                        type="button"
                                        onClick={() => setAuthMode('PASSWORD')}
                                        className="text-xs font-medium text-gray-500 hover:text-gray-300 hover:underline transition-colors"
                                    >
                                        Back to Password
                                    </button>
                                </div>
                                <div className="flex gap-4 mb-4">
                                    <input
                                        type="text"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="flex-1 px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all outline-none text-white placeholder:text-gray-600 tracking-widest text-center font-mono text-lg"
                                        placeholder="000000"
                                        required
                                    />
                                    {!otpSent ? (
                                        <button
                                            type="button"
                                            onClick={handleSendOtp}
                                            disabled={loading}
                                            className="px-4 py-3 bg-blue-600/10 text-blue-400 border border-blue-500/20 rounded-lg font-medium text-sm hover:bg-blue-600/20 transition-colors disabled:opacity-50"
                                        >
                                            <Mail className="w-5 h-5" />
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled
                                            className="px-4 py-3 bg-green-500/10 text-green-400 rounded-lg font-medium text-sm border border-green-500/20"
                                        >
                                            Sent
                                        </button>
                                    )}
                                </div>
                                {otpSent && (
                                    <p className="text-xs text-gray-500">
                                        Code sent to email ending in <strong>{maskedEmail}</strong>
                                    </p>
                                )}
                            </div>
                        )}

                        <button
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3.5 rounded-lg font-bold hover:shadow-lg hover:shadow-purple-600/20 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <span>Access Dashboard</span>
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-xs text-gray-600">
                            Protected by OneEdu Secure Gate. <br />
                            Report suspicious activity to your school admin.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
