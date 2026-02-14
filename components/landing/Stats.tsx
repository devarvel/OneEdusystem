"use client";

import { AnimatedNumber } from "@/components/ui/animated-number";

export const Stats = () => {
    return (
        <section className="py-20 border-y border-white/5 bg-white/[0.02]">
            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
                <div className="group">
                    <div className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500 mb-2">
                        <AnimatedNumber value={99.9} duration={2} suffix="%" />
                    </div>
                    <div className="text-gray-400 font-medium group-hover:text-white transition-colors">Uptime Guarantee</div>
                </div>
                <div className="group">
                    <div className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-500 mb-2">
                        <AnimatedNumber value={500} duration={2} prefix="+" />
                    </div>
                    <div className="text-gray-400 font-medium group-hover:text-white transition-colors">Schools Trusted</div>
                </div>
                <div className="group">
                    <div className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-red-500 mb-2">
                        <AnimatedNumber value={1} duration={2} suffix="M+" />
                    </div>
                    <div className="text-gray-400 font-medium group-hover:text-white transition-colors">Students Managed</div>
                </div>
            </div>
        </section>
    );
};
