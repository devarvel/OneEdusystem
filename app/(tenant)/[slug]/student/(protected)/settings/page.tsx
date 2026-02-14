"use client";

import { useState } from 'react';
import { Lock, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { updateStudent } from '@/actions/student';
import { useSession } from 'next-auth/react';

export default function StudentSettingsPage() {
    const { data: session } = useSession();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (password.length < 6) {
            setMessage({ type: 'error', text: "Password must be at least 6 characters" });
            return;
        }

        if (password !== confirmPassword) {
            setMessage({ type: 'error', text: "Passwords do not match" });
            return;
        }

        setLoading(true);

        try {
            // We reuse the updateStudent action. 
            // Note: In a real app, we should have a specific 'changePassword' action 
            // that validates old password or is strictly scoped. 
            // For MVP, since they are logged in, we allow updating self.
            const res = await updateStudent(session?.user?.id as string, {
                password: password
            });

            if (res.success) {
                setMessage({ type: 'success', text: "Password updated successfully" });
                setPassword('');
                setConfirmPassword('');
            } else {
                setMessage({ type: 'error', text: res.error || "Failed to update password" });
            }
        } catch (err) {
            setMessage({ type: 'error', text: "System error" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl">
            <h1 className="text-2xl font-bold text-white mb-2">Account Settings</h1>
            <p className="text-gray-400 mb-8">Manage your security preferences.</p>

            <div className="bg-[#090912] p-6 rounded-2xl shadow-sm border border-white/5">
                <div className="flex items-center gap-3 mb-6 pb-6 border-b border-white/5">
                    <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                        <Lock className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-white">Security</h2>
                        <p className="text-xs text-gray-400">Update your login password</p>
                    </div>
                </div>

                {message && (
                    <div className={`p-4 rounded-lg mb-6 flex items-center gap-3 ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}>
                        {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                        <span className="text-sm font-medium">{message.text}</span>
                    </div>
                )}

                <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">New Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-white placeholder:text-gray-600"
                            placeholder="Enter new password"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Confirm Password</label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-white placeholder:text-gray-600"
                            placeholder="Confirm new password"
                        />
                    </div>

                    <div className="pt-2">
                        <button
                            disabled={loading || !password}
                            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-600/20"
                        >
                            {loading ? 'Saving...' : 'Update Password'}
                            {!loading && <Save size={16} />}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
