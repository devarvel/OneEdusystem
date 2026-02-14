"use client";

import { useState } from "react";
import { updateSchoolSubscription } from "@/actions/subscription";
import { Save, Calendar, MonitorPlay, AlertCircle, CheckCircle2, DollarSign, Clock } from "lucide-react";
import { useRouter } from "next/navigation";

interface SubscriptionManagerProps {
    school: {
        _id: string;
        billingStatus: string;
        monthlyFee: number;
        trialEndsAt: string; // Date string
        termEndDate: string; // Date string
    };
}

const statusOptions = [
    { id: 'TRIAL', label: 'Trial Mode', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20', activeColor: 'bg-blue-500 text-white shadow-lg shadow-blue-500/20' },
    { id: 'ACTIVE', label: 'Active', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', activeColor: 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' },
    { id: 'GRACE', label: 'Grace Period', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20', activeColor: 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' },
    { id: 'SUSPENDED', label: 'Suspended', color: 'bg-rose-500/10 text-rose-400 border-rose-500/20', activeColor: 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' },
];

export default function SubscriptionManager({ school }: SubscriptionManagerProps) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState(school.billingStatus);
    const [monthlyFee, setMonthlyFee] = useState(school.monthlyFee || 25000);
    const [trialEndsAt, setTrialEndsAt] = useState(
        school.trialEndsAt ? new Date(school.trialEndsAt).toISOString().split('T')[0] : ''
    );
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const handleSave = async () => {
        setIsLoading(true);
        setMessage(null);

        try {
            const res = await updateSchoolSubscription(school._id, {
                billingStatus: status as any,
                monthlyFee: Number(monthlyFee),
                trialEndsAt: new Date(trialEndsAt)
            });

            if (res.success) {
                setMessage({ type: 'success', text: "Subscription successfully updated" });
                router.refresh();
            } else {
                setMessage({ type: 'error', text: res.message || "Failed to update subscription" });
            }
        } catch (error) {
            setMessage({ type: 'error', text: "An unexpected error occurred" });
        } finally {
            setIsLoading(false);
        }
    };

    const extendTrial = () => {
        const current = new Date(trialEndsAt);
        current.setDate(current.getDate() + 30);
        setTrialEndsAt(current.toISOString().split('T')[0]);
    };

    return (
        <div className="relative overflow-hidden bg-[#0A0A0A] border border-white/10 rounded-3xl p-8 isolate">
            {/* Background Glow */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -z-10" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl -z-10" />

            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 text-purple-300 border border-white/5 shadow-inner">
                    <MonitorPlay className="w-6 h-6" />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-white tracking-tight">Subscription Control</h3>
                    <p className="text-sm text-gray-400">Manage billing cycles and access levels</p>
                </div>
            </div>

            <div className="space-y-8">
                {/* Status Selector */}
                <div className="space-y-4">
                    <label className="text-sm font-medium text-gray-400 uppercase tracking-wider ml-1">Account Status</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {statusOptions.map((opt) => (
                            <button
                                key={opt.id}
                                onClick={() => setStatus(opt.id)}
                                className={`
                                    relative px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 border
                                    flex flex-col items-center justify-center gap-1.5
                                    ${status === opt.id
                                        ? `${opt.activeColor} border-transparent scale-[1.02]`
                                        : `${opt.color} bg-opacity-5 hover:bg-opacity-10 opacity-70 hover:opacity-100 hover:scale-[1.01]`
                                    }
                                `}
                            >
                                {status === opt.id && <CheckCircle2 className="w-4 h-4 absolute top-2 right-2 opacity-50" />}
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Monthly Fee */}
                    <div className="space-y-3 group">
                        <label className="text-sm font-medium text-gray-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <DollarSign className="w-4 h-4 text-emerald-500" />
                            Monthly Fee
                        </label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₦</span>
                            <input
                                type="number"
                                value={monthlyFee}
                                onChange={(e) => setMonthlyFee(Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl pl-10 pr-4 py-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all font-mono text-lg"
                                placeholder="0.00"
                            />
                        </div>
                        <p className="text-xs text-gray-500 pl-1 group-focus-within:text-purple-400 transition-colors">
                            The recurring fee charged to this school.
                        </p>
                    </div>

                    {/* Expiry Date */}
                    <div className="space-y-3 group">
                        <label className="text-sm font-medium text-gray-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-blue-500" />
                            License Expiry
                        </label>
                        <div className="flex gap-3">
                            <input
                                type="date"
                                value={trialEndsAt}
                                onChange={(e) => setTrialEndsAt(e.target.value)}
                                className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all font-mono"
                            />
                            <button
                                onClick={extendTrial}
                                className="px-5 py-4 bg-purple-500/10 border border-purple-500/20 hover:border-purple-500/50 hover:bg-purple-500/20 text-purple-300 rounded-2xl transition-all flex items-center justify-center gap-2 group/btn"
                                title="Add 30 Days"
                            >
                                <Calendar className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                                <span className="font-semibold">+30</span>
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 pl-1 group-focus-within:text-purple-400 transition-colors">
                            Date when current access expires (Trial or Paid).
                        </p>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="mt-10 pt-6 border-t border-white/5 flex items-center justify-between">
                <div className="flex-1">
                    {message && (
                        <div className={`
                            inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium animate-in fade-in slide-in-from-bottom-2
                            ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}
                        `}>
                            {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                            {message.text}
                        </div>
                    )}
                </div>

                <button
                    onClick={handleSave}
                    disabled={isLoading}
                    className={`
                        relative overflow-hidden px-8 py-3 bg-white text-black rounded-xl font-bold text-sm tracking-wide transition-all
                        hover:bg-gray-200 hover:scale-[1.02] active:scale-[0.98]
                        disabled:opacity-50 disabled:cursor-not-allowed
                        group
                    `}
                >
                    <span className="relative z-10 flex items-center gap-2">
                        {isLoading ? (
                            <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                        ) : (
                            <Save className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        )}
                        {isLoading ? 'SAVING...' : 'SAVE CHANGES'}
                    </span>
                </button>
            </div>
        </div>
    );
}

