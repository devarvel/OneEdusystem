
import React from 'react';
import connectToDatabase from '@/lib/db';
import BlogPost from '@/models/BlogPost';
import School from '@/models/School';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Plus, Edit, Trash } from 'lucide-react';

export default async function AdminBlogPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const session = await auth();

    const isSuperAdmin = session?.user?.role === 'SUPER_ADMIN';
    const isSchoolAdmin = session?.user?.role === 'SCHOOL_ADMIN' && session?.user?.slug === slug;

    if (!session || (!isSuperAdmin && !isSchoolAdmin)) {
        redirect('/login');
    }

    await connectToDatabase();

    let schoolId = session.user.schoolId;
    if (isSuperAdmin) {
        const schoolObj = await School.findOne({ slug }).select('_id');
        if (schoolObj) schoolId = schoolObj._id.toString();
    }

    // Fetch Posts
    const posts = await BlogPost.find({ schoolId: schoolId } as any).sort({ createdAt: -1 });

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Blog & News</h1>
                <Link
                    href={`/${slug}/admin/blog/new`}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition"
                >
                    <Plus size={18} />
                    New Post
                </Link>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {posts.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">
                        <p>No posts yet. Share news with your students and parents!</p>
                    </div>
                ) : (
                    <table className="w-full text-left bg-white">
                        <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
                            <tr>
                                <th className="px-6 py-4">Title</th>
                                <th className="px-6 py-4">Author</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {posts.map((post) => (
                                <tr key={post._id.toString()} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">{post.title}</td>
                                    <td className="px-6 py-4">{post.author}</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${post.isPublished ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                            }`}>
                                            {post.isPublished ? 'Published' : 'Draft'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(post.createdAt).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 text-right flex justify-end gap-2">
                                        {/* Placeholder Buttons for MVP */}
                                        <button className="text-gray-400 hover:text-indigo-600"><Edit size={16} /></button>
                                        <button className="text-gray-400 hover:text-red-600"><Trash size={16} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
