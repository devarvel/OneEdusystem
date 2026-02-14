import { Check } from "lucide-react";

export default function SovereignPricingPage() {
    const tiers = [
        {
            name: "Tier 1",
            price: "N250,000",
            range: "0 - 100 Students",
            features: ["Core Modules", "Standard Support", "Basic Reporting"],
            color: "blue"
        },
        {
            name: "Tier 2",
            price: "N500,000",
            range: "101 - 200 Students",
            features: ["Core Modules", "Priority Support", "Advanced Analytics", "Parent Portal"],
            color: "purple"
        },
        {
            name: "Tier 3",
            price: "N1,200,000",
            range: "201 - 500 Students",
            features: ["All Modules", "Dedicated Account Manager", "White Labeling", "API Access"],
            color: "emerald"
        },
        {
            name: "Enterprise",
            price: "Custom",
            range: "500+ Students",
            features: ["Full Customization", "On-Premise Option", "SLA", "24/7 Support"],
            color: "orange"
        }
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Pricing Structure</h1>
                    <p className="text-gray-400">Current platform pricing tiers and feature sets.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {tiers.map((tier) => (
                    <div key={tier.name} className="bg-[#090912] border border-white/5 rounded-2xl p-6 hover:border-white/20 transition-all group relative overflow-hidden">
                        <div className={`absolute top-0 left-0 w-full h-1 bg-${tier.color}-500 opacity-50`} />

                        <h3 className="text-lg font-bold text-white mb-1">{tier.name}</h3>
                        <p className="text-gray-500 text-sm mb-4">{tier.range}</p>

                        <div className="text-2xl font-bold text-white mb-6">{tier.price} <span className="text-sm font-normal text-gray-500">/ term</span></div>

                        <ul className="space-y-3">
                            {tier.features.map((feature) => (
                                <li key={feature} className="flex items-center gap-3 text-sm text-gray-300">
                                    <div className={`p-1 rounded-full bg-white/5 text-${tier.color}-400`}>
                                        <Check className="w-3 h-3" />
                                    </div>
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            <div className="p-8 bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-white/5 rounded-2xl flex items-center justify-between">
                <div>
                    <h3 className="text-xl font-bold text-white mb-2">Need to update pricing?</h3>
                    <p className="text-gray-400 max-w-xl">Pricing configurations are currently hardcoded in the system constants to ensure stability. To modify tiers or pricing logic, please contact the engineering team.</p>
                </div>
                <button className="px-6 py-3 bg-white text-black font-bold rounded-lg hover:bg-gray-100 transition-colors">
                    Request Update
                </button>
            </div>
        </div>
    );
}
