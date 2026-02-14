"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, GraduationCap, LogOut, User, Settings } from 'lucide-react';
import { signOut } from 'next-auth/react';

interface StudentSidebarProps {
    school: {
        name: string;
        logo?: string;
        slug: string;
    };
    student: {
        name: string;
        id: string;
    };
}

export default function StudentSidebar({ school, student }: StudentSidebarProps) {
    const pathname = usePathname();

    const menu = [
        { name: "Dashboard", icon: <LayoutDashboard size={20} />, href: `/${school.slug}/student/dashboard` },
        { name: "My Results", icon: <GraduationCap size={20} />, href: `/${school.slug}/student/results` },
        { name: "Settings", icon: <Settings size={20} />, href: `/${school.slug}/student/settings` },
    ];

    return (
        <aside className="w-64 bg-[#090912] border-r border-white/5 flex flex-col fixed h-full z-50">
            {/* Logo Area */}
            <div className="p-6 border-b border-white/5 flex items-center gap-3">
                {school.logo ? (
                    <img src={school.logo} alt="Logo" className="w-10 h-10 rounded-xl object-contain bg-white/5 p-1" />
                ) : (
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center font-bold text-xl text-white shadow-lg shadow-purple-900/20">
                        {school.name.substring(0, 1).toUpperCase()}
                    </div>
                )}
                <div className="min-w-0">
                    <div className="font-bold text-sm text-gray-100 truncate">{school.name}</div>
                    <div className="text-xs text-gray-500 uppercase tracking-wide">Student Portal</div>
                </div>
            </div>

            {/* Profile Summary */}
            <div className="p-4 bg-white/5 m-4 rounded-xl flex items-center gap-3 border border-white/5">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-gray-400 border border-white/5">
                    <User size={18} />
                </div>
                <div className="overflow-hidden">
                    <div className="font-semibold text-sm text-gray-100 truncate">{student.name}</div>
                    <div className="text-xs text-gray-500 flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                        Online
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto py-2 px-4 space-y-1 custom-scrollbar">
                {menu.map((item, i) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={i}
                            href={item.href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${isActive
                                    ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            {item.icon}
                            <span className="font-medium text-sm">{item.name}</span>
                        </Link>
                    );
                })}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-white/5 bg-[#07070E]">
                <button
                    onClick={() => signOut({ callbackUrl: `/${school.slug}/student/login` })}
                    className="w-full flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-500 text-gray-400 transition-all"
                >
                    <LogOut size={18} />
                    <span className="text-sm font-medium">Sign Out</span>
                </button>
            </div>
        </aside>
    );
}
