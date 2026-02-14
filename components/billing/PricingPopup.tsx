"use client";

import { useState, useEffect } from "react";
import { X, Check, Calculator, Info } from "lucide-react";

interface PricingPopupProps {
    school: {
        studentCountAtCensus: number;
        resultUnlockFee: number;
        monthlyFee?: number;
        currency?: string;
    };
    trigger?: boolean; // If true, force open
    onClose?: () => void;
}

export default function PricingPopup({ school, trigger, onClose }: PricingPopupProps) {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (trigger) {
            setIsOpen(true);
        }
    }, [trigger]);

    const studentCount = school.studentCountAtCensus || 0;
    // Default to 1500 if not set, for calculation/demo purposes
    const unlockFee = school.resultUnlockFee || 1500;
    const monthlyFee = school.monthlyFee || 25000;

    // Calculations (Per Term = 3 months rough approx or just Fixed Term Subscription)
    // PRD says: Subscription per term = 25,000 * 3 months = 75,000
    // But strictly it says "Charged only during active school terms".
    // Let's use the PRD example numbers.

    const parentRevenuePerTerm = studentCount * unlockFee;
    const subscriptionCostPerTerm = monthlyFee * 3;
    const netProfit = parentRevenuePerTerm - subscriptionCostPerTerm;
    const isProfitable = netProfit > 0;

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden scale-in-95 animate-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="bg-gradient-to-r from-emerald-900/40 to-black p-6 border-b border-white/10 flex justify-between items-start">
                    <div>
                        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                            <Calculator className="w-6 h-6 text-emerald-400" />
                            How OneEdu Pays for Itself
                        </h2>
                        <p className="text-gray-400 mt-1">Transforming your school's expenses into profit.</p>
                    </div>
                    <button
                        onClick={() => { setIsOpen(false); onClose?.(); }}
                        className="p-2 hover:bg-white/10 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-400" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-8">

                    {/* Snapshot Section */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                            <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">Your Students</p>
                            <p className="text-2xl font-mono text-white">{studentCount}</p>
                        </div>
                        <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                            <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">Unlock Fee</p>
                            <p className="text-2xl font-mono text-emerald-400">₦{unlockFee.toLocaleString()}</p>
                        </div>
                    </div>

                    {/* Calculations */}
                    <div className="space-y-4">
                        {/* Parents Pay */}
                        <div className="flex justify-between items-center p-3 rounded-lg hover:bg-white/5 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">1</div>
                                <div>
                                    <p className="text-white font-medium">What Parents Pay</p>
                                    <p className="text-gray-500 text-sm">{studentCount} students × ₦{unlockFee}</p>
                                </div>
                            </div>
                            <p className="text-white font-mono text-lg">₦{parentRevenuePerTerm.toLocaleString()}</p>
                        </div>

                        {/* You Pay */}
                        <div className="flex justify-between items-center p-3 rounded-lg hover:bg-white/5 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400 font-bold">2</div>
                                <div>
                                    <p className="text-white font-medium">What You Pay (Sub)</p>
                                    <p className="text-gray-500 text-sm">₦{monthlyFee.toLocaleString()} × 3 months</p>
                                </div>
                            </div>
                            <p className="text-white font-mono text-lg">- ₦{subscriptionCostPerTerm.toLocaleString()}</p>
                        </div>

                        <div className="border-t border-white/10 my-2"></div>

                        {/* Net Gain */}
                        <div className={`flex justify-between items-center p-4 rounded-xl border ${isProfitable ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${isProfitable ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                                    =
                                </div>
                                <div>
                                    <p className="text-white font-bold text-lg">Your Net Profit</p>
                                    <p className={`${isProfitable ? 'text-emerald-400' : 'text-red-400'} text-sm`}>Per Term</p>
                                </div>
                            </div>
                            <p className={`font-mono text-2xl font-bold ${isProfitable ? 'text-emerald-400' : 'text-red-400'}`}>
                                {isProfitable ? '+' : ''}₦{netProfit.toLocaleString()}
                            </p>
                        </div>
                    </div>

                    {/* Key Notes */}
                    <div className="bg-blue-900/20 border border-blue-900/30 rounded-lg p-4 flex gap-3 items-start">
                        <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                        <ul className="text-sm text-blue-200/80 space-y-1 list-disc list-inside">
                            <li>No charges during holidays (Term-only billing).</li>
                            <li>You control the unlock fee (₦1,500 - ₦2,000).</li>
                            <li>Predictable monthly subscription.</li>
                        </ul>
                    </div>

                </div>

                {/* Footer */}
                <div className="p-6 border-t border-white/10 flex justify-end gap-3 bg-white/5">
                    <button
                        onClick={() => { setIsOpen(false); onClose?.(); }}
                        className="px-6 py-2.5 rounded-xl bg-white text-black font-semibold hover:bg-gray-200 transition-colors"
                    >
                        Got it
                    </button>
                </div>
            </div>
        </div>
    );
}
