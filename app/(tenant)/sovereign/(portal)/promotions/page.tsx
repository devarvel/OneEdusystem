import { auth } from "@/auth";
import { getCoupons, createCoupon, deleteCoupon } from "@/actions/sovereign-promotion";
import { Tag, Calendar, Trash2, Plus, Percent } from "lucide-react";

export default async function SovereignPromotionsPage() {
    const { data: coupons } = await getCoupons();

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Campaigns & Promotions</h1>
                    <p className="text-gray-400">Manage discount codes and promotional offers.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* List */}
                <div className="lg:col-span-2 space-y-4">
                    {coupons && coupons.length > 0 ? (
                        coupons.map((coupon: any) => (
                            <div key={coupon._id} className="p-4 bg-[#090912] border border-white/5 rounded-xl flex items-center justify-between group">
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-xl bg-pink-500/10 flex items-center justify-center text-pink-400 border border-pink-500/20">
                                        <Percent className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-mono text-lg font-bold text-white tracking-widest">{coupon.code}</h3>
                                        <p className="text-xs text-gray-500">{coupon.description}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6">
                                    <div className="text-right">
                                        <div className="text-sm text-gray-400 flex items-center gap-1 justify-end">
                                            <Calendar className="w-3 h-3" /> Expires
                                        </div>
                                        <div className="text-white font-medium">{new Date(coupon.validUntil).toLocaleDateString()}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm text-gray-400">Discount</div>
                                        <div className="text-emerald-400 font-bold">{coupon.discountPercentage}%</div>
                                    </div>

                                    <form action={async () => {
                                        "use server";
                                        await deleteCoupon(coupon._id);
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
                            No active coupons.
                        </div>
                    )}
                </div>

                {/* Create Form */}
                <div className="bg-[#090912] border border-white/5 rounded-2xl p-6 h-fit sticky top-6">
                    <h3 className="text-lg font-bold text-white mb-4">Create Coupon</h3>
                    <form action={async (formData) => {
                        "use server";
                        await createCoupon(formData);
                    }} className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Coupon Code</label>
                            <input name="code" placeholder="e.g. SUMMER2024" required className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white font-mono uppercase focus:border-blue-500 focus:outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Description</label>
                            <input name="description" placeholder="Summer Discount" className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white focus:border-blue-500 focus:outline-none" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1">Discount (%)</label>
                                <input name="discountPercentage" type="number" max="100" required className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white focus:border-blue-500 focus:outline-none" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1">Expires On</label>
                                <input name="validUntil" type="date" required className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white focus:border-blue-500 focus:outline-none" />
                            </div>
                        </div>
                        <button type="submit" className="w-full py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 mt-2">
                            <Plus className="w-4 h-4" /> Create Campaign
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
