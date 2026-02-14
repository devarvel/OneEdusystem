import { auth } from "@/auth";
import School from "@/models/School";
import { redirect } from "next/navigation";
import { CheckCircle2, Lock, Unlock, ArrowRight, LayoutDashboard, Database, School as SchoolIcon } from "lucide-react";
import connectToDatabase from "@/lib/db";

// Server Action to complete setup or check status
async function completeWelcome(slug: string) {
    "use server";
    // For now, just mark as complete or move to next step?
    // User flow: Welcome Gate -> Forced Setup Checklist.
    // So this button "Complete Setup" should probably just dismiss the "Welcome" intro 
    // and show the Checklist, OR just verify requirements are met.

    // Actually, "Complete Setup" button on Welcome Gate -> Shows Setup Checklist?
    // Let's implement this page as a stateful flow or just a static gate?

    // Re-reading requirements:
    // 5. Welcome Gate (Info) -> Button "Complete Setup"
    // 6. Forced Setup Checklist (Soft Lock). 

    // I will simply redirect to the dashboard, but the Dashboard Layout will check logic.
    // Wait, if I redirect to dashboard and layout checks logic, layout will redirect back here?
    // Infinite loop risk.

    // Better: This page handles BOTH.
    redirect(`/${slug}/admin`);
}

export default async function OnboardingPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const session = await auth();
    if (!session) redirect('/login');

    await connectToDatabase();
    const school = await School.findOne({ slug });

    if (!school) return <div>School not found</div>;

    // If already setup, redirect to dashboard
    if (school.isSetupComplete) {
        redirect(`/${slug}/admin`);
    }

    const termEnd = new Date(school.termEndDate).toLocaleDateString();

    return (
        <div className="min-h-screen bg-[#050510] text-white flex items-center justify-center p-6">
            <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-0 md:gap-8 bg-[#090912] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">

                {/* Left Side: Welcome & Trial Info */}
                <div className="p-10 flex flex-col justify-between bg-gradient-to-br from-blue-900/20 to-purple-900/20 relative">
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />

                    <div className="relative z-10">
                        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mb-8 shadow-lg shadow-blue-900/50">
                            <SchoolIcon className="w-6 h-6 text-white" />
                        </div>

                        <h1 className="text-4xl font-bold mb-4">Welcome to OneEdu</h1>
                        <p className="text-gray-400 text-lg leading-relaxed">
                            Your school is now running on the world's most advanced education operating system.
                        </p>
                    </div>

                    <div className="mt-12 space-y-6 relative z-10">
                        <div className="bg-white/5 border border-white/10 rounded-xl p-5 backdrop-blur-sm">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-sm font-bold text-emerald-400 uppercase tracking-wider">Free Trial Active</span>
                            </div>
                            <p className="text-2xl font-bold">Term 1 Access</p>
                            <p className="text-sm text-gray-500 mt-1">Expires on {termEnd}</p>
                        </div>
                    </div>
                </div>

                {/* Right Side: Features & Action */}
                <div className="p-10 flex flex-col justify-center">
                    <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
                        <Unlock className="w-5 h-5 text-blue-500" />
                        What's Unlocked
                    </h2>

                    <div className="space-y-6 mb-10">
                        <div className="flex items-start gap-4">
                            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                                <LayoutDashboard className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-bold">Full Admin Dashboard</h3>
                                <p className="text-sm text-gray-400">Manage students, classes, and staff.</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4">
                            <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
                                <Database className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-bold">Result Processing</h3>
                                <p className="text-sm text-gray-400">Generate and publish result sheets.</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4">
                            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                                <CheckCircle2 className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-bold">Unlimited Students</h3>
                                <p className="text-sm text-gray-400">No caps during your trial period.</p>
                            </div>
                        </div>
                    </div>

                    <form action={async () => {
                        "use server";
                        await connectToDatabase();
                        // Mark as complete for now to unblock, 
                        // or we can implement the multi-step checklist here later.
                        // For "Welcome Gate" phase, we just acknowledge.
                        await School.findOneAndUpdate({ slug }, { isSetupComplete: true });
                        redirect(`/${slug}/admin`);
                    }}>
                        <button className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-all flex items-center justify-center gap-2 shadow-lg shadow-white/10 group">
                            Enter Dashboard <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </form>

                    <p className="text-center text-xs text-gray-500 mt-6">
                        By entering, you agree to our Terms of Service.
                    </p>
                </div>
            </div>
        </div>
    );
}
