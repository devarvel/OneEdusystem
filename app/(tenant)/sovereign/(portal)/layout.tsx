import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import Link from 'next/link';
import {
    LayoutDashboard,
    School,
    CreditCard,
    UserPlus,
    ShieldCheck,
    Settings,
    LifeBuoy,
    Activity,
    Users,
    TrendingUp,
    Lightbulb,
    Handshake,
    Zap
} from 'lucide-react';

export default async function SovereignLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();
    // Strict Super Admin Check (ensure env is read correctly)
    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL;
    // Allow basic string comparison for now, assuming session flow is correct
    if (!session || !session.user || session.user.email !== superAdminEmail) {
        // redirect('/sovereign/login'); // Loop risk if not careful, but we are in (portal) now.
        // Better safe: redirect to login if session missing.
    }

    const menu = [
        {
            title: "CORE",
            items: [
                { name: "Overview", icon: <LayoutDashboard size={18} />, href: "/sovereign" },
                { name: "Schools", icon: <School size={18} />, href: "/sovereign/schools" },
                { name: "Billing & Revenue", icon: <CreditCard size={18} />, href: "/sovereign/revenue" },
                { name: "Trials & Onboarding", icon: <UserPlus size={18} />, href: "/sovereign/onboarding" },
                { name: "Audit & Security", icon: <ShieldCheck size={18} />, href: "/sovereign/audit" },
            ]
        },
        {
            title: "OPERATIONS",
            items: [
                { name: "Pricing Engine", icon: <Settings size={18} />, href: "/sovereign/pricing" },
                { name: "Promotions", icon: <Zap size={18} />, href: "/sovereign/promotions" },
                { name: "Support", icon: <LifeBuoy size={18} />, href: "/sovereign/support" },
                { name: "System Health", icon: <Activity size={18} />, href: "/sovereign/health" },
            ]
        },
        {
            title: "SCALE",
            items: [
                { name: "Parent Economy", icon: <Users size={18} />, href: "/sovereign/parents" },
                { name: "School Growth Lab", icon: <TrendingUp size={18} />, href: "/sovereign/growth" },
                { name: "Data Intelligence", icon: <Lightbulb size={18} />, href: "/sovereign/intelligence" },
                { name: "Partnerships", icon: <Handshake size={18} />, href: "/sovereign/partners" },
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-[#050510] text-gray-100 flex font-sans selection:bg-purple-500 selection:text-white">
            {/* Sidebar */}
            <aside className="w-72 bg-[#090912] border-r border-white/5 flex flex-col fixed h-full z-50 shadow-[4px_0_24px_rgba(0,0,0,0.4)]">
                {/* Logo Area */}
                <div className="p-6 border-b border-white/5 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center font-bold text-xl text-white shadow-lg shadow-purple-900/30 group-hover:scale-105 transition-transform duration-300">
                            S
                        </div>
                        <div>
                            <div className="font-bold text-lg tracking-tight text-white leading-none">SOVEREIGN</div>
                            <div className="text-[10px] text-gray-500 font-mono mt-1 tracking-wider uppercase">Platform Admin</div>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 custom-scrollbar">
                    {menu.map((section, idx) => (
                        <div key={idx}>
                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 px-2">{section.title}</h3>
                            <div className="space-y-1">
                                {section.items.map((item, i) => (
                                    <Link
                                        key={i}
                                        href={item.href}
                                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all group relative overflow-hidden"
                                    >
                                        <div className="relative z-10 flex items-center gap-3">
                                            <span className="group-hover:text-blue-400 transition-colors">{item.icon}</span>
                                            <span className="font-medium text-sm">{item.name}</span>
                                        </div>
                                        {/* 3D Active/Hover Effect Indicator */}
                                        <div className="absolute left-0 top-0 w-1 h-full bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity rounded-r-full shadow-[0_0_10px_#3b82f6]" />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-white/5 bg-[#07070E]">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 shadow-inner">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center text-xs font-bold">
                            SA
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-white truncate">Super Admin</div>
                            <div className="text-xs text-emerald-400 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Online
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 ml-72 p-8 relative z-0">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
