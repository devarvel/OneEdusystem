"use client";

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

// Dynamically import PaystackButton to avoid SSR issues
const PaystackButton = dynamic(
    () => import('react-paystack').then((mod) => mod.PaystackButton),
    { ssr: false }
);

interface SetupFeePaymentProps {
    school: {
        name: string;
        email: string;
        invoiceAmount: number;
        currency?: string;
    };
}

export default function SetupFeePayment({ school }: SetupFeePaymentProps) {
    const router = useRouter();
    const [verifying, setVerifying] = useState(false);

    // Paystack Config
    const config = {
        reference: (new Date()).getTime().toString(),
        email: school.email,
        amount: school.invoiceAmount * 100, // Paystack takes kobo
        publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '',
        metadata: {
            schoolName: school.name,
            custom_fields: []
        }
    };

    const handleSuccess = async (reference: any) => {
        setVerifying(true);
        try {
            // Call Server Action to verify transaction
            const res = await fetch('/api/billing/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reference: reference.reference, schoolSlug: window.location.hostname.split('.')[0] }) // Basic slug extraction logic for now
            });

            if (res.ok) {
                router.refresh();
            } else {
                alert("Verification failed. Please contact support.");
            }
        } catch (error) {
            console.error("Payment verification error", error);
            alert("Something went wrong verifying payment.");
        } finally {
            setVerifying(false);
        }
    };

    const handleClose = () => {
        console.log('Payment closed');
    };

    return (
        <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center text-white p-4">
            <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center space-y-6">
                <div className="h-16 w-16 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto text-indigo-400">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                </div>

                <div>
                    <h1 className="text-2xl font-bold">Access Restricted</h1>
                    <p className="text-zinc-400 mt-2">
                        Your school account is currently <strong>INVOICED</strong> or <strong>SUSPENDED</strong>.
                        Please clear your outstanding balance to restore access.
                    </p>
                </div>

                <div className="bg-black/50 p-4 rounded-lg flex justify-between items-center border border-zinc-800">
                    <span className="text-zinc-400">Total Due</span>
                    <span className="text-xl font-bold font-mono text-emerald-400">
                        ₦{school.invoiceAmount.toLocaleString()}
                    </span>
                </div>

                <div className="pt-4">
                    {verifying ? (
                        <button disabled className="w-full bg-indigo-600/50 text-white rounded-lg px-4 py-3 font-medium cursor-not-allowed">
                            Verifying Payment...
                        </button>
                    ) : (
                        <PaystackButton
                            {...config}
                            text="Pay Now"
                            onSuccess={handleSuccess}
                            onClose={handleClose}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-4 py-3 font-medium transition-colors"
                        />
                    )}
                </div>

                <p className="text-xs text-zinc-600">
                    Secure payment processed by Paystack.
                </p>
            </div>
        </div>
    );
}
