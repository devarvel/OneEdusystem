"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ChevronRight, ShieldCheck, Zap, Globe } from "lucide-react";
import { Parallax } from "@/components/ui/parallax";

export const Hero = () => {
    return (
        <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden min-h-screen flex items-center justify-center">
            {/* Background Gradients */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-blue-600/20 rounded-full blur-[100px] -z-10 mix-blend-screen animate-pulse duration-[5000ms]" />
            <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-purple-600/10 rounded-full blur-[120px] -z-10" />

            <div className="max-w-7xl mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
                {/* Text Content */}
                <div className="text-center lg:text-left">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs font-medium text-blue-400 mb-8 backdrop-blur-sm"
                    >
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                        </span>
                        OneEdu V2.0 is Live
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight"
                    >
                        The Future of <br />
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-500 to-indigo-500">
                            School Management
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto lg:mx-0 mb-10 leading-relaxed"
                    >
                        Automate results, streamline billing, and manage your entire institution with a platform built for speed, security, and scale.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
                    >
                        <Link
                            href="/register"
                            className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-bold flex items-center justify-center gap-2 transition-all hover:scale-105 shadow-[0_0_40px_-10px_rgba(37,99,235,0.5)] group"
                        >
                            Start Free Trial <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link
                            href="#how-it-works"
                            className="w-full sm:w-auto px-8 py-4 bg-[#1A1A2E] border border-white/10 hover:border-white/20 text-white rounded-full font-bold flex items-center justify-center gap-2 transition-all hover:bg-white/5"
                        >
                            How It Works
                        </Link>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.8, delay: 0.6 }}
                        className="mt-8 flex items-center justify-center lg:justify-start gap-4 text-sm text-gray-500"
                    >
                        <div className="flex -space-x-2">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className={`w-8 h-8 rounded-full border-2 border-[#050510] bg-gray-700 flex items-center justify-center text-xs text-white`}>
                                    {/* Placeholder avatars */}
                                </div>
                            ))}
                        </div>
                        <p>Trusted by 500+ schools</p>
                    </motion.div>
                </div>

                {/* Visual Content / Parallax */}
                <div className="relative hidden lg:block h-[600px]">
                    <Parallax offset={30} className="w-full h-full flex items-center justify-center">
                        {/* Central Dashboard Mockup Placeholder */}
                        <div className="relative w-[500px] h-[350px] bg-[#0F0F1A] border border-white/10 rounded-xl shadow-2xl overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-purple-500/10 opacity-50" />
                            {/* Mock content */}
                            <div className="p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <div className="h-4 w-24 bg-white/10 rounded" />
                                    <div className="flex gap-2">
                                        <div className="w-2 h-2 rounded-full bg-red-500" />
                                        <div className="w-2 h-2 rounded-full bg-yellow-500" />
                                        <div className="w-2 h-2 rounded-full bg-green-500" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-4 mb-6">
                                    <div className="h-20 bg-white/5 rounded-lg" />
                                    <div className="h-20 bg-white/5 rounded-lg" />
                                    <div className="h-20 bg-white/5 rounded-lg" />
                                </div>
                                <div className="h-32 bg-white/5 rounded-lg w-full" />
                            </div>
                        </div>

                        {/* Floating Elements */}
                        <motion.div
                            animate={{ y: [0, -10, 0] }}
                            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                            className="absolute -top-10 -right-10 bg-[#1A1A2E] border border-white/10 p-4 rounded-xl shadow-xl backdrop-blur-md"
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-green-500/20 rounded-lg">
                                    <ShieldCheck className="w-6 h-6 text-green-500" />
                                </div>
                                <div>
                                    <div className="text-xs text-gray-400">Security</div>
                                    <div className="font-bold text-white">Bank-Grade</div>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            animate={{ y: [0, 15, 0] }}
                            transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
                            className="absolute bottom-10 -left-10 bg-[#1A1A2E] border border-white/10 p-4 rounded-xl shadow-xl backdrop-blur-md"
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-500/20 rounded-lg">
                                    <Zap className="w-6 h-6 text-blue-500" />
                                </div>
                                <div>
                                    <div className="text-xs text-gray-400">Speed</div>
                                    <div className="font-bold text-white">Light-fast</div>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            animate={{ x: [0, 10, 0] }}
                            transition={{ repeat: Infinity, duration: 6, ease: "easeInOut", delay: 0.5 }}
                            className="absolute top-1/2 -right-20 bg-[#1A1A2E] border border-white/10 p-4 rounded-xl shadow-xl backdrop-blur-md"
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-500/20 rounded-lg">
                                    <Globe className="w-6 h-6 text-purple-500" />
                                </div>
                                <div>
                                    <div className="text-xs text-gray-400">Access</div>
                                    <div className="font-bold text-white">Global</div>
                                </div>
                            </div>
                        </motion.div>
                    </Parallax>
                </div>
            </div>
        </section>
    );
};
