"use client";

import { useState } from "react";
import { createAnnouncement, deleteAnnouncement, updateAnnouncement } from "@/actions/announcement";
import { Plus, Trash2, Mic, Users, Megaphone, Pencil, X } from "lucide-react";
import { useRouter } from "next/navigation";

export default function AnnouncementsClient({ initialData, slug, schoolId }: { initialData: any[], slug: string, schoolId?: string }) {
    const [isCreating, setIsCreating] = useState(false);
    const [editingItem, setEditingItem] = useState<any>(null); // State for editing
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.currentTarget);

        const payload = {
            title: formData.get('title'),
            content: formData.get('content'),
            targetAudience: formData.get('targetAudience'),
            schoolId: schoolId
        };

        if (editingItem) {
            await updateAnnouncement(editingItem._id, payload);
        } else {
            await createAnnouncement(payload);
        }

        setLoading(false);
        setIsCreating(false);
        setEditingItem(null); // Clear editing state
        router.refresh();
    };

    const handleEdit = (item: any) => {
        setEditingItem(item);
        setIsCreating(true);
    };

    const handleCancel = () => {
        setIsCreating(false);
        setEditingItem(null);
    }

    const handleDelete = async (id: string) => {
        if (confirm("Delete this announcement?")) {
            await deleteAnnouncement(id);
            router.refresh();
        }
    }

    return (
        <div className="p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Announcements</h1>
                    <p className="text-gray-400">Broadcast messages to teachers, parents, or everyone.</p>
                </div>
                <button
                    onClick={() => { setIsCreating(true); setEditingItem(null); }}
                    className="flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-lg shadow-blue-600/20"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    New Announcement
                </button>
            </div>

            {isCreating && (
                <form onSubmit={handleSubmit} className="mb-8 bg-white/5 border border-white/10 p-6 rounded-xl animate-in slide-in-from-top-4 fade-in duration-300">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-white">{editingItem ? 'Edit Announcement' : 'New Announcement'}</h3>
                        <button type="button" onClick={handleCancel} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
                    </div>
                    <div className="grid gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Title</label>
                            <input
                                name="title"
                                defaultValue={editingItem?.title}
                                required
                                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white"
                                placeholder="e.g. Mid-Term Break"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Content</label>
                            <textarea
                                name="content"
                                defaultValue={editingItem?.content}
                                required
                                rows={4}
                                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white"
                                placeholder="Write your message..."
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Target Audience</label>
                            <select
                                name="targetAudience"
                                defaultValue={editingItem?.targetAudience || 'ALL'}
                                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white [&>option]:bg-gray-900"
                            >
                                <option value="ALL">Everyone</option>
                                <option value="PARENTS">Parents Only</option>
                                <option value="TEACHERS">Teachers Only</option>
                            </select>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button type="button" onClick={handleCancel} className="px-6 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors">
                                Cancel
                            </button>
                            <button disabled={loading} className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg disabled:opacity-50">
                                {loading ? 'Saving...' : (editingItem ? 'Save Changes' : 'Post Announcement')}
                            </button>
                        </div>
                    </div>
                </form>
            )}

            <div className="grid gap-4">
                {initialData.length > 0 ? (
                    initialData.map((item) => (
                        <div key={item._id} className="bg-white/[0.02] border border-white/10 rounded-xl p-6 hover:bg-white/[0.04] transition-colors relative group">
                            <div className="flex items-start justify-between">
                                <div className="flex gap-4">
                                    <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                                        <Megaphone className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-white mb-1">{item.title}</h3>
                                        <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                                            <span className="bg-white/5 px-2 py-0.5 rounded border border-white/10">{item.targetAudience}</span>
                                            <span>•</span>
                                            <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                                            <span>•</span>
                                            <span>By {item.authorName}</span>
                                        </div>
                                        <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{item.content}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => handleEdit(item)} className="text-gray-600 hover:text-blue-400 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Pencil className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleDelete(item._id)} className="text-gray-600 hover:text-red-400 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-12 text-gray-500 bg-white/[0.01] rounded-xl border border-dashed border-white/10">
                        No announcements yet.
                    </div>
                )}
            </div>
        </div>
    );
}
