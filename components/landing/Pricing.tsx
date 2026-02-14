"use client";

import { FadeIn } from "@/components/ui/fade-in";
import Link from "next/link";
import { Check } from "lucide-react";

export const Pricing = () => {
    return (
        <section id="pricing" className="py-32 relative">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-20">
                    <FadeIn>
                        <h2 className="text-3xl md:text-5xl font-bold mb-6">Simple, Transparent Pricing</h2>
                        <p className="text-gray-400 text-lg">Start for free, scale as you grow.</p>
                    </FadeIn>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    {/* Standard Plan */}
                    <FadeIn delay={0.1} className="h-full">
                        <div className="h-full p-8 rounded-3xl bg-white/5 border border-white/10 flex flex-col hover:border-blue-500/30 transition-colors">
                            <h3 className="text-xl font-bold mb-2">Starter</h3>
                            <div className="text-3xl font-bold mb-6">$0 <span className="text-sm font-normal text-gray-400">/ month</span></div>
                            <p className="text-gray-400 mb-8">Perfect for small schools just getting started.</p>

                            <ul className="space-y-4 mb-8 flex-1">
                                {["Up to 100 Students", "Basic Result Generation", "Email Support"].map((feature, i) => (
                                    <li key={i} className="flex items-center gap-3 text-sm text-gray-300">
                                        <Check className="w-4 h-4 text-blue-500" /> {feature}
                                    </li>
                                ))}
                            </ul>

                            <Link href="/register" className="w-full py-3 rounded-xl border border-white/20 hover:bg-white/5 text-center transition-colors font-medium">
                                Get Started
                            </Link>
                        </div>
                    </FadeIn>

                    {/* Pro Plan (Highlighted) */}
                    <FadeIn delay={0.2} className="h-full">
                        <div className="h-full p-8 rounded-3xl bg-gradient-to-b from-blue-600/10 to-purple-600/10 border border-blue-500/50 flex flex-col relative overflow-hidden group">
                            <div className="absolute top-0 right-0 bg-blue-500 text-xs px-3 py-1 rounded-bl-xl font-bold">POPULAR</div>
                            <h3 className="text-xl font-bold mb-2 text-white">Professional</h3>
                            <div className="text-3xl font-bold mb-6">$50 <span className="text-sm font-normal text-gray-400">/ month</span></div>
                            <p className="text-gray-400 mb-8">For growing institutions needing more power.</p>

                            <ul className="space-y-4 mb-8 flex-1">
                                {["Up to 1,000 Students", "Premium Result Templates", "Priority Support", "Finance Module"].map((feature, i) => (
                                    <li key={i} className="flex items-center gap-3 text-sm text-white">
                                        <div className="p-1 bg-blue-500 rounded-full"><Check className="w-3 h-3 text-white" /></div> {feature}
                                    </li>
                                ))}
                            </ul>

                            <Link href="/register" className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-center transition-colors font-bold shadow-lg shadow-blue-500/25">
                                Start Free Trial
                            </Link>
                        </div>
                    </FadeIn>

                    {/* Enterprise Plan */}
                    <FadeIn delay={0.3} className="h-full">
                        <div className="h-full p-8 rounded-3xl bg-white/5 border border-white/10 flex flex-col hover:border-purple-500/30 transition-colors">
                            <h3 className="text-xl font-bold mb-2">Enterprise</h3>
                            <div className="text-3xl font-bold mb-6">Custom</div>
                            <p className="text-gray-400 mb-8">Tailored solutions for large organizations.</p>

                            <ul className="space-y-4 mb-8 flex-1">
                                {["Unlimited Students", "Custom Branding", "Dedicated Account Manager", "API Access"].map((feature, i) => (
                                    <li key={i} className="flex items-center gap-3 text-sm text-gray-300">
                                        <Check className="w-4 h-4 text-purple-500" /> {feature}
                                    </li>
                                ))}
                            </ul>

                            <Link href="/contact" className="w-full py-3 rounded-xl border border-white/20 hover:bg-white/5 text-center transition-colors font-medium">
                                Contact Sales
                            </Link>
                        </div>
                    </FadeIn>
                </div>
            </div>
        </section>
    );
};
