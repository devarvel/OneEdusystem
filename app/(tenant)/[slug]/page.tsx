
import React from 'react';
import { notFound } from 'next/navigation';
import connectToDatabase from '@/lib/db';
import School from '@/models/School';
import BlogPost from '@/models/BlogPost';
import Announcement from '@/models/Announcement';
import { Megaphone } from 'lucide-react';
import Link from 'next/link';
import { ArrowRight, GraduationCap, Users, Lock, ChevronRight, BookOpen } from 'lucide-react';

// Force dynamic to ensure we get fresh data
export const dynamic = 'force-dynamic';

export default async function SchoolLandingPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    await connectToDatabase();

    const school = await School.findOne({ slug });

    if (!school) {
        return notFound();
    }

    // Fetch Latest 3 Blog Posts
    const recentPosts = await BlogPost.find({
        schoolId: school._id,
        isPublished: true
    } as any)
        .sort({ createdAt: -1 })
        .sort({ createdAt: -1 })
        .limit(3);

    // Fetch Active Announcements for Everyone
    const announcements = await Announcement.find({
        schoolId: school._id,
        targetAudience: 'ALL',
        isPublished: true
    } as any).sort({ createdAt: -1 }).limit(5);

    return (
        <div className="min-h-screen font-sans text-gray-100 bg-[#050510] overflow-x-hidden selection:bg-purple-500 selection:text-white">
            {/* Background Gradients */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-blue-600/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] bg-purple-600/10 rounded-full blur-[120px]" />
            </div>

            {/* Navigation */}
            <nav className="relative z-50 border-b border-white/5 bg-black/20 backdrop-blur-md px-6 py-4 flex justify-between items-center sticky top-0">
                <div className="flex items-center space-x-3">
                    {school.logo ? (
                        <img src={school.logo} alt="Logo" className="h-10 w-10 object-contain rounded-xl bg-white/5 p-1" />
                    ) : (
                        <div className="h-10 w-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-purple-900/20">
                            {school.name.substring(0, 1).toUpperCase()}
                        </div>
                    )}
                    <div>
                        <div className="font-bold text-lg leading-tight tracking-tight text-white">{school.name}</div>
                        <div className="text-[10px] text-gray-400 uppercase tracking-widest">{school.slogan || 'Excellence in Education'}</div>
                    </div>
                </div>

                <div className="flex items-center space-x-4">
                    <Link
                        href={`/${slug}/student/login`}
                        className="hidden md:flex text-sm font-medium text-gray-400 hover:text-white transition-colors"
                    >
                        Student Portal
                    </Link>
                    <Link
                        href={`/${slug}/admin`}
                        className="px-5 py-2 rounded-full bg-white/5 hover:bg-white/10 text-white text-sm font-medium border border-white/10 transition-all hover:scale-105 flex items-center gap-2"
                    >
                        <Lock className="w-4 h-4" />
                        Staff Login
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative z-10 py-32 px-6 text-center">
                <div className="max-w-4xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium mb-6 animate-fade-in-up">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                        </span>
                        Managed by OneEdu Digital Systems
                    </div>

                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-500 drop-shadow-sm">
                        Welcome to <br />
                        <span className="text-white">{school.name}</span>
                    </h1>

                    <p className="max-w-2xl mx-auto text-xl text-gray-400 mb-12 leading-relaxed">
                        Experience the future of education management. Empowering students, teachers, and parents with seamless digital tools.
                    </p>

                    <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                        <Link
                            href={`/${slug}/student/login`}
                            className="px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold transition-all shadow-lg shadow-purple-600/25 hover:shadow-purple-600/40 hover:scale-[1.02] flex items-center gap-2 w-full sm:w-auto justify-center"
                        >
                            <GraduationCap className="w-5 h-5" />
                            Check Results
                        </Link>
                        <Link
                            href={`/${slug}/admin`}
                            className="px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium transition-all hover:scale-[1.02] flex items-center gap-2 w-full sm:w-auto justify-center"
                        >
                            <Users className="w-5 h-5" />
                            Staff Dashboard
                        </Link>
                    </div>
                </div>
            </section>

            {/* Announcements Section */}
            {announcements.length > 0 && (
                <section className="relative z-10 py-12 px-6 max-w-4xl mx-auto">
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-6 md:p-8 backdrop-blur-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-yellow-500/20 rounded-lg text-yellow-400">
                                <Megaphone className="w-6 h-6" />
                            </div>
                            <h2 className="text-2xl font-bold text-white">Announcements</h2>
                        </div>
                        <div className="space-y-6">
                            {announcements.map((ann: any) => (
                                <div key={ann._id.toString()} className="border-b border-white/5 last:border-0 pb-6 last:pb-0">
                                    <h3 className="text-lg font-semibold text-white mb-2">{ann.title}</h3>
                                    <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{ann.content}</p>
                                    <div className="mt-3 text-xs text-gray-500 flex items-center justify-between">
                                        <span>Posted by {ann.authorName}</span>
                                        <span>{new Date(ann.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Blog / News Section */}
            <section className="relative z-10 py-24 px-6 max-w-7xl mx-auto">
                <div className="flex justify-between items-end mb-12 border-b border-white/5 pb-6">
                    <div>
                        <h2 className="text-3xl font-bold text-white mb-2">Latest News</h2>
                        <p className="text-gray-400">Updates and announcements from the school.</p>
                    </div>
                    {recentPosts.length > 0 && (
                        <Link href="#" className="flex items-center gap-1 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors">
                            View All <ChevronRight className="w-4 h-4" />
                        </Link>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {recentPosts.length > 0 ? (
                        recentPosts.map((post: any) => (
                            <div key={post._id.toString()} className="group bg-white/5 rounded-2xl border border-white/10 overflow-hidden hover:border-blue-500/30 transition-all hover:bg-white/[0.07]">
                                <div className="h-48 w-full bg-slate-800 relative overflow-hidden">
                                    {post.coverImage ? (
                                        <img src={post.coverImage} alt={post.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                    ) : (
                                        <div className="h-full w-full flex items-center justify-center text-gray-600">
                                            <BookOpen className="w-12 h-12 opacity-20" />
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                                    <div className="absolute bottom-4 left-4 right-4">
                                        <div className="flex items-center text-xs text-gray-300 mb-2">
                                            <span className="px-2 py-1 rounded-md bg-white/10 backdrop-blur-sm border border-white/10">{new Date(post.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6">
                                    <h3 className="font-bold text-xl text-white mb-3 line-clamp-2 group-hover:text-blue-400 transition-colors">{post.title}</h3>
                                    <p className="text-gray-400 text-sm mb-4 line-clamp-3 leading-relaxed">
                                        {post.content.substring(0, 150)}...
                                    </p>
                                    <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-gray-500">
                                        <span>By {post.author}</span>
                                        <span className="flex items-center gap-1 text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                            Read More <ArrowRight className="w-3 h-3" />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-3 text-center py-20 bg-white/[0.02] rounded-3xl border border-dashed border-white/10">
                            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-600">
                                <BookOpen className="w-8 h-8" />
                            </div>
                            <p className="text-gray-400 text-lg">No news updates published yet.</p>
                            <p className="text-gray-600 text-sm mt-2">Check back later for announcements.</p>
                        </div>
                    )}
                </div>
            </section>

            <footer className="relative z-10 py-12 text-center text-sm text-gray-500 border-t border-white/5 bg-black/40">
                <p>&copy; {new Date().getFullYear()} {school.name}. All rights reserved.</p>
                <p className="mt-2 text-xs opacity-60">Powered by OneEdu Digital Systems</p>
            </footer>
        </div>
    );
}
