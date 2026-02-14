"use client";

import { FadeIn } from "@/components/ui/fade-in";
import { Zap, ShieldCheck, Globe, BarChart3, Users, Lock } from "lucide-react";

const features = [
    {
        icon: <Zap className="w-6 h-6 text-yellow-400" />,
        title: "Instant Processing",
        desc: "Process thousands of student results in seconds with our high-power compute engine.",
        colSpan: "md:col-span-1",
    },
    {
        icon: <ShieldCheck className="w-6 h-6 text-emerald-400" />,
        title: "Bank-Grade Security",
        desc: "Student records are encrypted at rest and in transit. Your data is yours alone.",
        colSpan: "md:col-span-2",
    },
    {
        icon: <Globe className="w-6 h-6 text-blue-400" />,
        title: "Global Accessibility",
        desc: "Access your dashboard from anywhere in the world. 100% cloud-native architecture.",
        colSpan: "md:col-span-2",
    },
    {
        icon: <BarChart3 className="w-6 h-6 text-purple-400" />,
        title: "Insightful Analytics",
        desc: "Track meaningful metrics to improve school performance.",
        colSpan: "md:col-span-1",
    },
];

export const Features = () => {
    return (
        <section id="features" className="py-32 relative">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center max-w-3xl mx-auto mb-20">
                    <FadeIn delay={0.1}>
                        <h2 className="text-3xl md:text-5xl font-bold mb-6">
                            Built for the <span className="text-gradient">Modern School</span>
                        </h2>
                    </FadeIn>
                    <FadeIn delay={0.2}>
                        <p className="text-gray-400 text-lg">
                            Every tool you need to run your institution, integrated into one seamless ecosystem.
                        </p>
                    </FadeIn>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {features.map((feature, i) => (
                        <FadeIn key={i} delay={0.1 * i} className={`${feature.colSpan} h-full`}>
                            <div className="h-full p-8 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 transition-all group hover:-translate-y-1 duration-300">
                                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                                <p className="text-gray-400 leading-relaxed">{feature.desc}</p>
                            </div>
                        </FadeIn>
                    ))}
                </div>
            </div>
        </section>
    );
};
