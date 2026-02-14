"use client";

import { Download, FileText, Calendar, Lock, Loader2 } from "lucide-react";
import { useState } from "react";
import { getSignedResultUrl, initializeResultPayment } from "@/actions/result";

export default function ResultCard({ result }: { result: any }) {
    const [loading, setLoading] = useState(false);
    const [isPaid, setIsPaid] = useState(result.isPaid);

    const [showTokenInput, setShowTokenInput] = useState(false);
    const [token, setToken] = useState("");

    const handleUnlock = async () => {
        setLoading(true);
        const res = await initializeResultPayment(result._id);

        if (res.success) {
            if (res.free) {
                setIsPaid(true); // Free access
            } else if (res.url) {
                window.location.href = res.url; // Redirect to Paystack
            }
        } else {
            alert(res.error || "Failed to initialize payment");
        }
        setLoading(false);
    };

    const handleTokenUnlock = async () => {
        if (token.length !== 6) {
            alert("Please enter a valid 6-digit token.");
            return;
        }
        setLoading(true);
        const { manualUnlockResult } = await import("@/actions/result");
        const res = await manualUnlockResult(result._id, token);

        if (res.success) {
            setIsPaid(true);
            setShowTokenInput(false);
            alert("Result unlocked successfully!");
        } else {
            alert(res.error || "Invalid Token");
        }
        setLoading(false);
    };

    const handleDownload = async () => {
        setLoading(true);
        const res = await getSignedResultUrl(result._id);
        setLoading(false);

        if (res.success && res.url) {
            window.open(res.url, '_blank');
        } else {
            alert(`Error: ${res.error || "Unknown failure"}`);
        }
    };

    return (
        <div className="group relative bg-[#090912] border border-white/5 rounded-2xl p-6 hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/10 transition-all hover:-translate-y-1">
            <div className={`absolute top-6 right-6 p-2 rounded-lg transition-colors ${isPaid ? 'bg-blue-500/10 text-blue-400 group-hover:bg-blue-600 group-hover:text-white' : 'bg-red-500/10 text-red-400'}`}>
                {isPaid ? <FileText className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>

            <h2 className="font-bold text-lg text-white mb-2 pr-12">{result.title}</h2>

            <div className="space-y-3 mb-6">
                <div className="flex items-center text-sm text-gray-400">
                    <Calendar className="w-4 h-4 mr-2" />
                    {result.classSession} • {result.term}
                </div>
                {/* Debug Info */}

                {!isPaid && (
                    <div className="bg-red-500/10 text-red-400 text-xs px-2 py-1 rounded inline-block border border-red-500/20">
                        Result Locked
                    </div>
                )}
            </div>

            {isPaid ? (
                <button
                    onClick={handleDownload}
                    disabled={loading}
                    className="flex items-center justify-center w-full px-4 py-3 bg-emerald-600/10 border border-emerald-500/20 rounded-xl text-sm font-bold text-emerald-400 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all disabled:opacity-50"
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                    View Result
                </button>
            ) : (
                <div className="space-y-2">
                    {!showTokenInput ? (
                        <>
                            <button
                                onClick={handleUnlock}
                                disabled={loading}
                                className="flex items-center justify-center w-full px-4 py-3 bg-white/5 border border-white/5 rounded-xl text-sm font-medium text-gray-300 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Unlock Result"}
                            </button>
                            <button
                                onClick={() => setShowTokenInput(true)}
                                disabled={loading}
                                className="flex items-center justify-center w-full px-4 py-2 bg-transparent border border-white/5 rounded-xl text-xs font-medium text-gray-400 hover:text-white hover:border-white/20 transition-all disabled:opacity-50"
                            >
                                I have a Token
                            </button>
                        </>
                    ) : (
                        <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
                            <input
                                type="text"
                                maxLength={6}
                                placeholder="Enter 6-digit PIN"
                                value={token}
                                onChange={(e) => setToken(e.target.value.replace(/\D/g, ''))}
                                className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-center text-white text-lg tracking-widest focus:outline-none focus:border-blue-500 transition-colors"
                            />
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setShowTokenInput(false)}
                                    className="flex-1 py-2 bg-white/5 rounded-lg text-xs text-gray-400 hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleTokenUnlock}
                                    disabled={loading || token.length !== 6}
                                    className="flex-1 py-2 bg-blue-600 rounded-lg text-xs text-white font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                                >
                                    {loading ? <Loader2 className="w-3 h-3 animate-spin mx-auto" /> : "Unlock"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
