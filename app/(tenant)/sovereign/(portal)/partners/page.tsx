import { auth } from "@/auth";
import { getPartners, createPartner, deletePartner } from "@/actions/partner";
import { Users, Plus, MapPin, Trash2 } from "lucide-react";

export default async function SovereignPartnersPage() {
    const { data: partners } = await getPartners();

    async function handleAdd(formData: FormData) {
        "use server";
        const name = formData.get("name") as string;
        const email = formData.get("email") as string;
        const region = formData.get("region") as string;
        const commissionRate = Number(formData.get("commissionRate"));

        await createPartner({ name, email, region, commissionRate });
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Partners & Resellers</h1>
                    <p className="text-gray-400">Manage regional partners and commission structures.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* List */}
                <div className="lg:col-span-2 space-y-4">
                    {partners && partners.length > 0 ? (
                        partners.map((partner: any) => (
                            <div key={partner._id} className="p-4 bg-[#090912] border border-white/5 rounded-xl flex items-center justify-between group">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400">
                                        <Users className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white">{partner.name}</h3>
                                        <div className="flex items-center gap-3 text-xs text-gray-500">
                                            <span>{partner.email}</span>
                                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {partner.region}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="text-right">
                                        <span className="block text-xs text-gray-400">Commission</span>
                                        <span className="text-emerald-400 font-mono font-bold">{partner.commissionRate}%</span>
                                    </div>
                                    <form action={async () => {
                                        "use server";
                                        await deletePartner(partner._id);
                                    }}>
                                        <button className="p-2 text-gray-600 hover:text-red-400 transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </form>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-12 text-center text-gray-500 border border-dashed border-white/10 rounded-xl">
                            No partners registered.
                        </div>
                    )}
                </div>

                {/* Add Form */}
                <div className="bg-[#090912] border border-white/5 rounded-2xl p-6 h-fit sticky top-6">
                    <h3 className="text-lg font-bold text-white mb-4">Register New Partner</h3>
                    <form action={handleAdd} className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Full Name</label>
                            <input name="name" required className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white focus:border-blue-500 focus:outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Email Address</label>
                            <input name="email" type="email" required className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white focus:border-blue-500 focus:outline-none" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1">Region</label>
                                <input name="region" required placeholder="e.g. Lagos" className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white focus:border-blue-500 focus:outline-none" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1">Commission (%)</label>
                                <input name="commissionRate" type="number" defaultValue={10} className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white focus:border-blue-500 focus:outline-none" />
                            </div>
                        </div>
                        <button type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 mt-2">
                            <Plus className="w-4 h-4" /> Add Partner
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
