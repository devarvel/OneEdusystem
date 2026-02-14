"use client";

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Eye, EyeOff } from 'lucide-react';

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get('callbackUrl');

    // Try to extract slug from callbackUrl e.g. /school-name/admin...
    let derivedSlug = '';
    if (callbackUrl) {
        const match = callbackUrl.match(/^\/([^\/]+)/);
        if (match && match[1] && !['login', 'api', '_next'].includes(match[1])) {
            derivedSlug = match[1];
        }
    }

    const defaultSlug = searchParams.get('slug') || derivedSlug || '';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [slug, setSlug] = useState(defaultSlug);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const result = await (signIn as any)('credentials', {
                email,
                password,
                // If the user typed a specific slug, use that.
                // Otherwise fall back to the URL param, or empty string.
                slug: slug || defaultSlug,
                redirect: false,
            });

            if (result?.error) {
                setError('Invalid credentials');
                setLoading(false);
            } else {
                // Priority 1: Explicit callbackUrl
                if (callbackUrl) {
                    router.push(callbackUrl);
                    return;
                }

                // Priority 2: School Slug (Tenant Admin/Student)
                // Note: We use the state 'slug' here because the user might have typed it
                if (slug) {
                    router.push(`/${slug}/admin`);
                }
                // Priority 3: Super Admin
                else if (email === process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAIL) {
                    // Redirect to the Sovereign Subdomain
                    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN;
                    const protocol = window.location.protocol;
                    const host = window.location.host;

                    let sovereignUrl = '';

                    if (host.includes('localhost')) {
                        // Localhost Handling (sovereign.localhost:3000)
                        // We assume the current port is included in `host`
                        const port = host.split(':')[1] || '3000';
                        sovereignUrl = `${protocol}//sovereign.localhost:${port}`;
                    } else if (rootDomain) {
                        // Production with Root Domain
                        sovereignUrl = `${protocol}//sovereign.${rootDomain}`;
                    } else {
                        // Fallback (might fail if no wildcard DNS, but best guess)
                        // Heuristic: prepend sovereign. to the current host
                        sovereignUrl = `${protocol}//sovereign.${host}`;
                    }

                    router.push(sovereignUrl);
                }
                // Priority 4: Default Home
                else {
                    router.push('/');
                }
            }
        } catch (err) {
            setError('Login failed');
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md p-8 relative z-10">
            <Link href="/" className="inline-flex items-center text-sm text-gray-400 hover:text-white mb-8 transition-colors">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
            </Link>

            <div className="glass p-8 rounded-2xl shadow-2xl backdrop-blur-xl bg-black/40 border-white/10">
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl mx-auto flex items-center justify-center font-bold text-xl text-white mb-4">
                        O
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-2">Welcome Back</h1>
                    <p className="text-gray-400 text-sm">Sign in to your OneEdu account</p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-lg text-sm mb-6 text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">School Slug</label>
                        <input
                            type="text"
                            value={slug}
                            onChange={(e) => setSlug(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                            placeholder="school-name (optional)"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                            placeholder="admin@school.com"
                            required
                        />
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-1.5">
                            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wide">Password</label>
                            <Link href="/forgot-password" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
                                Forgot password?
                            </Link>
                        </div>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all pr-10"
                                placeholder="••••••••"
                                required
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

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold py-3.5 rounded-lg shadow-lg hover:shadow-blue-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transform hover:scale-[1.02]"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}
                    </button>
                </form>
            </div>

            <p className="text-center text-gray-500 text-xs mt-8">
                By signing in, you agree to our Terms of Service and Privacy Policy.
            </p>
        </div>
    );
}

export default function LoginPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-[#050510] relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 rounded-full blur-[100px]" />
            </div>

            <Suspense fallback={<div className="text-white">Loading...</div>}>
                <LoginForm />
            </Suspense>
        </div>
    );
}
