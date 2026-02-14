"use client";

import { FadeIn } from "@/components/ui/fade-in";
import { ArrowRight } from "lucide-react";

const steps = [
    {
        number: "01",
        title: "Register Your School",
        desc: "Sign up in minutes. We'll help you import your existing student data effortlessly.",
    },
    {
        number: "02",
        title: "Configure Classes",
        desc: "Set up your class structures, subjects, and grading systems to match your curriculum.",
    },
    {
        number: "03",
        title: "Generate Results",
        desc: "Input scores and let OneEdu handle the calculations, report card generation, and distribution.",
    },
];

export const HowItWorks = () => {
    return (
        <section id="how-it-works" className="py-32 bg-white/[0.02] border-y border-white/5 relative overflow-hidden">
            {/* Background Decorative */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-3xl -z-10" />

            <div className="max-w-7xl mx-auto px-6">
                <div className="mb-20">
                    <FadeIn>
                        <div className="inline-block px-3 py-1 mb-4 text-xs font-semibold tracking-wider text-blue-400 uppercase bg-blue-500/10 rounded-full">
                            Workflow
                        </div>
                        <h2 className="text-3xl md:text-5xl font-bold max-w-2xl">
                            From Chaos to Clarity in <br />
                            <span className="text-white">Three Simple Steps</span>
                        </h2>
                    </FadeIn>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                    {/* Connecting Line (Desktop) */}
                    <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-[2px] bg-gradient-to-r from-blue-500/0 via-blue-500/20 to-blue-500/0 border-t border-dashed border-white/20" />

                    {steps.map((step, i) => (
                        <FadeIn key={i} delay={0.2 * i} direction="up">
                            <div className="relative z-10">
                                <div className="w-24 h-24 bg-[#0F0F1A] border border-white/10 rounded-2xl flex items-center justify-center text-3xl font-bold text-gray-700 mb-8 shadow-2xl mx-auto md:mx-0 group hover:border-blue-500/50 transition-colors">
                                    <span className="group-hover:text-blue-400 transition-colors">{step.number}</span>
                                </div>
                                <h3 className="text-2xl font-bold mb-4">{step.title}</h3>
                                <p className="text-gray-400 leading-relaxed text-lg">
                                    {step.desc}
                                </p>
                            </div>
                        </FadeIn>
                    ))}
                </div>
            </div>
        </section>
    );
};
