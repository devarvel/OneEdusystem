"use client";

import { useState } from "react";
import { updateUnlockFee } from "@/actions/subscription";
import { Save, Info, AlertCircle } from "lucide-react";
import PricingPopup from "./PricingPopup";
import { useRouter } from "next/navigation";

interface BillingSettingsProps {
    school: {
        _id: string; // Passed as serialized string or we use school.id
        resultUnlockFee: number;
        studentCountAtCensus: number;
        monthlyFee: number;
        currency?: string;
    };
}

export default function BillingSettingsClient({ school }: BillingSettingsProps) {
    const router = useRouter();
    const [unlockFee, setUnlockFee] = useState(school.resultUnlockFee || 1500);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const [showPopup, setShowPopup] = useState(false);

    const handleSave = async () => {
        setIsLoading(true);
        setMessage(null);

        // Validation Range
        if (unlockFee < 1500 || unlockFee > 2000) {
            setMessage({ type: 'error', text: "Fee must be between ₦1,500 and ₦2,000" });
            setIsLoading(false);
            return;
        }

        try {
            const res = await updateUnlockFee(school._id, unlockFee);
            if (res.success) {
                setMessage({ type: 'success', text: res.message });
                router.refresh();
            } else {
                setMessage({ type: 'error', text: res.message || "Failed to update" });
            }
        } catch (error) {
            setMessage({ type: 'error', text: "An error occurred" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="text-xl font-bold text-white mb-2">Result Unlock Fee</h3>
                        <p className="text-gray-400 text-sm">Set the amount parents pay to check results.</p>
                    </div>
                    <button
                        onClick={() => setShowPopup(true)}
                        className="text-emerald-400 text-sm hover:text-emerald-300 flex items-center gap-1 transition-colors"
                    >
                        <Info className="w-4 h-4" />
                        How Pricing Works
                    </button>
                </div>

                <div className="max-w-md space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Fee per student (₦)
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                value={unlockFee}
                                onChange={(e) => setUnlockFee(Number(e.target.value))}
                                min={1500}
                                max={2000}
                                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-mono"
                            />
                            <div className="absolute right-4 top-3.5 text-xs text-gray-500">
                                Range: ₦1,500 - ₦2,000
                            </div>
                        </div>
                    </div>

                    {message && (
                        <div className={`p-3 rounded-lg flex items-start gap-2 text-sm ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                            <AlertCircle className="w-4 h-4 mt-0.5" />
                            {message.text}
                        </div>
                    )}

                    <button
                        onClick={handleSave}
                        disabled={isLoading}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? (
                            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <Save className="w-4 h-4" />
                                Save Changes
                            </>
                        )}
                    </button>
                </div>
            </div>

            <PricingPopup
                school={school}
                trigger={showPopup}
                onClose={() => setShowPopup(false)}
            />
        </div>
    );
}
