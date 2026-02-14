"use client";

import { FadeIn } from "@/components/ui/fade-in";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const CTA = () => {
    return (
        <section className="py-32">
            <div className="max-w-5xl mx-auto px-6">
                <FadeIn>
                    <div className="relative rounded-[2.5rem] overflow-hidden p-12 md:p-24 text-center bg-gradient-to-r from-blue-900/40 via-[#1e1b4b] to-purple-900/40 border border-white/10 shadow-2xl">
                        {/* Grid Background */}
                        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 pointer-events-none" />

                        <div className="relative z-10">
                            <h2 className="text-4xl md:text-6xl font-bold mb-8 tracking-tight">
                                Ready to transform <br /> your school?
                            </h2>
                            <p className="text-gray-300 text-lg md:text-xl mb-10 max-w-2xl mx-auto">
                                Join hundreds of forward-thinking institutions using OneEdu to power their daily operations.
                            </p>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                                <Link
                                    href="/register"
                                    className="w-full sm:w-auto px-10 py-5 bg-white text-black text-lg font-bold rounded-full hover:bg-gray-100 transition-colors shadow-xl flex items-center justify-center gap-2 group"
                                >
                                    Get Started Now <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                                <Link
                                    href="/contact"
                                    className="w-full sm:w-auto px-10 py-5 bg-transparent border border-white/20 hover:bg-white/5 text-white text-lg font-bold rounded-full transition-colors"
                                >
                                    Book a Demo
                                </Link>
                            </div>
                        </div>
                    </div>
                </FadeIn>
            </div>
        </section>
    );
};
