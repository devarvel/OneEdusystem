"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, use } from "react";
import { verifyResultPayment } from "@/actions/result";
import { Loader2, CheckCircle, XCircle } from "lucide-react";

export default function VerifyPaymentPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = use(params);
    const searchParams = useSearchParams();
    const router = useRouter();
    const reference = searchParams.get("reference");

    const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');

    useEffect(() => {
        if (!reference) {
            setStatus('error');
            return;
        }

        async function verify() {
            try {
                const res = await verifyResultPayment(reference!);
                if (res.success) {
                    setStatus('success');
                    setTimeout(() => {
                        router.push(`/${slug}/student/results`);
                    }, 2000);
                } else {
                    setStatus('error');
                }
            } catch (error) {
                setStatus('error');
            }
        }

        verify();
    }, [reference, router, slug]);

    return (
        <div className="flex flex-col items-center justify-center min-h-[400px] p-6">
            {status === 'verifying' && (
                <>
                    <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
                    <h2 className="text-xl font-bold text-white">Verifying Payment...</h2>
                    <p className="text-gray-400">Please wait while we confirm your transaction.</p>
                </>
            )}

            {status === 'success' && (
                <>
                    <CheckCircle className="w-12 h-12 text-green-500 mb-4" />
                    <h2 className="text-xl font-bold text-white">Payment Successful!</h2>
                    <p className="text-gray-400">Redirecting you to your results...</p>
                </>
            )}

            {status === 'error' && (
                <>
                    <XCircle className="w-12 h-12 text-red-500 mb-4" />
                    <h2 className="text-xl font-bold text-white">Verification Failed</h2>
                    <p className="text-gray-400">Could not verify payment. Please contact support.</p>
                    <button
                        onClick={() => router.push(`/${slug}/student/results`)}
                        className="mt-4 px-4 py-2 bg-white/10 rounded-lg text-white hover:bg-white/20"
                    >
                        Go Back
                    </button>
                </>
            )}
        </div>
    );
}
