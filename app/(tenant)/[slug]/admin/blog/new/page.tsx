
"use client";

import { createBlogPost } from "@/actions/blog";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function NewBlogPostPage({ params }: { params: { slug: string } }) {
    const { slug } = params;
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.currentTarget);

        const res = await createBlogPost(slug, formData);

        setLoading(false);
        if (res.success) {
            router.push(`/${slug}/admin/blog`);
        } else {
            alert(res.error);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">Create New Post</h1>

            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm border space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input name="title" required className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. End of Term Party" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                    <textarea name="content" required rows={8} className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Write something amazing..." />
                </div>

                <div className="flex items-center">
                    <input type="checkbox" name="isPublished" id="pub" className="h-4 w-4 text-indigo-600 rounded" />
                    <label htmlFor="pub" className="ml-2 text-sm text-gray-700">Publish immediately</label>
                </div>

                <div className="border-t pt-6">
                    <h3 className="text-sm font-semibold text-gray-900 mb-4">Attachments</h3>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Images (Optional)</label>
                            <input type="file" name="images" accept="image/*" multiple className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Documents (Optional)</label>
                            <input type="file" name="documents" multiple className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                        </div>

                        <p className="text-xs text-yellow-600 bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                            Note: All attached files will be automatically deleted 7 days after posting to save storage.
                        </p>
                    </div>
                </div>

                <div className="pt-4">
                    <button disabled={loading} className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50">
                        {loading ? 'Saving...' : 'Create Post'}
                    </button>
                </div>
            </form>
        </div>
    );
}
