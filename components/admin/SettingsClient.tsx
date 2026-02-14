"use client";

import { useState } from "react";
import { updateSchoolSettings } from "@/actions/settings";
import { Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SettingsClient({ school }: { school: any }) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        const data = {
            name: formData.get('name'),
            slogan: formData.get('slogan'),
            logo: formData.get('logo'), // In real app, this would be file upload handling URL
            primaryColor: formData.get('primaryColor'),
            secondaryColor: formData.get('secondaryColor'),
            resultAccessFee: Number(formData.get('resultAccessFee')), // Added
            schoolId: school._id, // Required for Super Admin to identify school
        };

        const res = await updateSchoolSettings(data);
        if (res.success) {
            alert("Settings updated!");
            router.refresh();
        } else {
            alert("Failed to update");
        }
        setLoading(false);
    };

    return (
        <form onSubmit={handleSubmit} className="max-w-2xl bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
            <div className="grid gap-6">
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">School Name</label>
                    <input name="name" defaultValue={school.name} required className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Slogan</label>
                    <input name="slogan" defaultValue={school.slogan} className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Primary Color</label>
                        <div className="flex items-center gap-2">
                            <input type="color" name="primaryColor" defaultValue={school.primaryColor || '#4F46E5'} className="h-10 w-20 bg-transparent border-0 rounded cursor-pointer" />
                            <span className="text-xs text-gray-500">Brand Color</span>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Secondary Color</label>
                        <div className="flex items-center gap-2">
                            <input type="color" name="secondaryColor" defaultValue={school.secondaryColor || '#F3F4F6'} className="h-10 w-20 bg-transparent border-0 rounded cursor-pointer" />
                            <span className="text-xs text-gray-500">Background</span>
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Logo URL</label>
                    <input name="logo" defaultValue={school.logo} className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white text-sm font-mono" placeholder="https://..." />
                    <p className="text-xs text-gray-600 mt-1">Direct image link (e.g. from Cloudinary)</p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Result Access Fee (N)</label>
                    <input type="number" name="resultAccessFee" defaultValue={school.resultAccessFee} className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white" placeholder="0" />
                    <p className="text-xs text-gray-600 mt-1">Amount students must pay to check results. Set to 0 for free access.</p>
                </div>

                <div className="pt-4 border-t border-white/10 flex justify-end">
                    <button disabled={loading} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center shadow-lg shadow-blue-600/20 disabled:opacity-50">
                        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Save Changes
                    </button>
                </div>
            </div>
        </form>
    );
}
