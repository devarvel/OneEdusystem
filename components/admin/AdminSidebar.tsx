"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
    LayoutDashboard,
    Users,
    GraduationCap,
    Settings,
    LogOut,
    School as SchoolIcon,
    Bell,
    CreditCard,
    Receipt,
    Megaphone,
    UserCog,
    Activity,
    BookOpen,
    ListChecks,
    Zap,
    Wallet
} from 'lucide-react';

interface AdminSidebarProps {
    school: {
        name: string;
        logo?: string;
        slug: string;
    };
    role: string;
}

export default function AdminSidebar({ school, role }: AdminSidebarProps) {
    const pathname = usePathname();
    const [isMobileOpen, setIsMobileOpen] = React.useState(false);

    // Close sidebar on route change (mobile)
    React.useEffect(() => {
        setIsMobileOpen(false);
    }, [pathname]);

    const schoolAdminMenu = [
        {
            title: "OVERVIEW",
            items: [
                { name: "Dashboard", icon: <LayoutDashboard size={20} />, href: `/${school.slug}/admin` },
                { name: "Promotions", icon: <Zap size={20} />, href: `/${school.slug}/admin/promotions` }, // Execute
            ]
        },
        {
            title: "MANAGEMENT",
            items: [
                { name: "Parents", icon: <Users size={20} />, href: `/${school.slug}/admin/parents` },
                { name: "Users & Roles", icon: <UserCog size={20} />, href: `/${school.slug}/admin/users` },
                { name: "Announcements", icon: <Megaphone size={20} />, href: `/${school.slug}/admin/announcements` },
            ]
        },
        {
            title: "FINANCE",
            items: [
                { name: "Billing", icon: <CreditCard size={20} />, href: `/${school.slug}/admin/billing` },
                { name: "Transactions", icon: <Receipt size={20} />, href: `/${school.slug}/admin/transactions` },
                { name: "Payment Settings", icon: <Wallet size={20} />, href: `/${school.slug}/admin/settings/payment` },
            ]
        },
        {
            title: "CONFIGURATION",
            items: [
                { name: "Settings", icon: <Settings size={20} />, href: `/${school.slug}/admin/settings` },
            ]
        }
    ];

    const classAdminMenu = [
        {
            title: "ACADEMIC",
            items: [
                { name: "Dashboard", icon: <LayoutDashboard size={20} />, href: `/${school.slug}/admin` },
                { name: "Students", icon: <Users size={20} />, href: `/${school.slug}/admin/students` },
                { name: "Classes", icon: <BookOpen size={20} />, href: `/${school.slug}/admin/classes` },
            ]
        },
        {
            title: "CORE Work",
            items: [
                { name: "Results", icon: <GraduationCap size={20} />, href: `/${school.slug}/admin/results` },
                { name: "Promotions", icon: <ListChecks size={20} />, href: `/${school.slug}/admin/promotions` }, // Checklist
            ]
        },
        {
            title: "LOGS",
            items: [
                { name: "Activity Log", icon: <Activity size={20} />, href: `/${school.slug}/admin/activity` },
            ]
        }
    ];

    // Default to School Admin if role is missing or unknown for now, or maybe empty?
    // Let's assume SCHOOL_ADMIN is default fall back or we check strictly.
    const menu = role === 'CLASS_ADMIN' ? classAdminMenu : schoolAdminMenu;

    return (
        <>
            {/* Mobile Toggle Button */}
            <button
                onClick={() => setIsMobileOpen(!isMobileOpen)}
                className="md:hidden fixed top-4 left-4 z-50 p-2 bg-[#090912] border border-white/10 rounded-lg text-white shadow-lg"
            >
                <div className="space-y-1.5">
                    <span className={`block w-6 h-0.5 bg-white transition-transform ${isMobileOpen ? 'rotate-45 translate-y-2' : ''}`} />
                    <span className={`block w-6 h-0.5 bg-white transition-opacity ${isMobileOpen ? 'opacity-0' : ''}`} />
                    <span className={`block w-6 h-0.5 bg-white transition-transform ${isMobileOpen ? '-rotate-45 -translate-y-2' : ''}`} />
                </div>
            </button>

            {/* Backdrop for Mobile */}
            {isMobileOpen && (
                <div 
                    className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-200"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            <aside className={`
                fixed top-0 left-0 h-full w-72 bg-[#090912] border-r border-white/5 flex flex-col z-50 shadow-[4px_0_24px_rgba(0,0,0,0.4)]
                transform transition-transform duration-300 ease-in-out
                ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
                md:translate-x-0
            `}>
                {/* Logo Area */}
                <div className="p-6 border-b border-white/5 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
                    <div className="flex items-center gap-3">
                        {school.logo ? (
                            <img src={school.logo} alt="Logo" className="w-10 h-10 rounded-xl object-contain bg-white/5" />
                        ) : (
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center font-bold text-xl text-white shadow-lg shadow-purple-900/30 group-hover:scale-105 transition-transform duration-300">
                                {school.name.substring(0, 1).toUpperCase()}
                            </div>
                        )}
                        <div className="min-w-0">
                            <div className="font-bold text-lg tracking-tight text-white leading-none truncate">{school.name}</div>
                            <div className="text-[10px] text-gray-500 font-mono mt-1 tracking-wider uppercase">
                                {role === 'CLASS_ADMIN' ? 'Class Admin' : 'School Admin'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 custom-scrollbar">
                    {menu.map((section, idx) => (
                        <div key={idx}>
                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 px-2">{section.title}</h3>
                            <div className="space-y-1">
                                {section.items.map((item, i) => {
                                    const isActive = pathname === item.href || pathname?.startsWith(item.href + '/'); // Basic active check
                                    return (
                                        <Link
                                            key={i}
                                            href={item.href}
                                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group relative overflow-hidden ${isActive
                                                ? 'text-white bg-white/5'
                                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                                                }`}
                                        >
                                            <div className="relative z-10 flex items-center gap-3">
                                                <span className={`${isActive ? 'text-blue-400' : 'group-hover:text-blue-400'} transition-colors`}>
                                                    {item.icon}
                                                </span>
                                                <span className="font-medium text-sm">{item.name}</span>
                                            </div>
                                            {/* 3D Active Indicator */}
                                            {isActive && (
                                                <div className="absolute left-0 top-0 w-1 h-full bg-blue-500 rounded-r-full shadow-[0_0_10px_#3b82f6]" />
                                            )}
                                            {/* Hover Indicator */}
                                            {!isActive && (
                                                <div className="absolute left-0 top-0 w-1 h-full bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity rounded-r-full" />
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-white/5 bg-[#07070E]">
                    <button
                        onClick={() => signOut({ callbackUrl: `/${school.slug}/admin` })}
                        className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 shadow-inner hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-500 transition-all group"
                    >
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-gray-400 group-hover:bg-red-500/20 group-hover:text-red-500 transition-colors">
                            <LogOut size={14} />
                        </div>
                        <span className="text-sm font-medium text-gray-400 group-hover:text-red-500">Sign Out</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
