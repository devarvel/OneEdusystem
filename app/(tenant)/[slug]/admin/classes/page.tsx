
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getClassStats } from "@/actions/class";
import { BookOpen, Users, ChevronRight } from "lucide-react";
import Link from "next/link";

import connectToDatabase from "@/lib/db";
import School from "@/models/School";

export default async function ClassesPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const session = await auth();

    const isSuperAdmin = session?.user?.role === 'SUPER_ADMIN';
    const isSchoolAdmin = session?.user?.role === 'SCHOOL_ADMIN' && session?.user?.slug === slug;
    const isClassAdmin = session?.user?.role === 'CLASS_ADMIN' && session?.user?.slug === slug;

    if (!session || (!isSuperAdmin && !isSchoolAdmin && !isClassAdmin)) {
        redirect(`/login?callbackUrl=/${slug}/admin/classes`);
    }

    let schoolId = session.user.schoolId;

    if (isSuperAdmin) {
        await connectToDatabase();
        const school = await School.findOne({ slug }).select('_id');
        if (!school) {
            return <div>School not found</div>;
        }
        schoolId = school._id.toString();
    }

    const { data: classes } = await getClassStats(schoolId);

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-white mb-2">My Classes</h1>
            <p className="text-gray-400 mb-8">Overview of student enrollment across all class levels.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {classes?.map((cls: any) => (
                    <div
                        key={cls.name}
                        className={`bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/[0.07] transition-all group ${cls.totalStudents === 0 ? 'opacity-60' : ''
                            }`}
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="w-12 h-12 rounded-xl bg-blue-600/20 flex items-center justify-center text-blue-400 group-hover:bg-blue-600/30 transition-colors">
                                <BookOpen className="w-6 h-6" />
                            </div>
                            <span className="text-3xl font-bold text-white">{cls.totalStudents}</span>
                        </div>

                        <h3 className="text-xl font-bold text-white mb-1">{cls.name}</h3>
                        <p className="text-sm text-gray-500 mb-6">Total Active Students</p>

                        <div className="space-y-3">
                            {cls.arms.length > 0 ? (
                                cls.arms.map((arm: any, idx: number) => (
                                    <div key={idx} className="flex items-center justify-between text-sm p-2 rounded-lg bg-black/20">
                                        <span className="text-gray-400 font-mono">Arm {arm.name}</span>
                                        <span className="text-white font-medium">{arm.count} Students</span>
                                    </div>
                                ))
                            ) : (
                                <div className="text-xs text-gray-600 italic p-2">No active arms</div>
                            )}
                        </div>

                        <div className="mt-6 pt-4 border-t border-white/5">
                            <Link
                                href={`/${slug}/admin/students?class=${cls.name}`}
                                className="flex items-center justify-center w-full py-2 rounded-lg bg-white/5 hover:bg-blue-600 hover:text-white text-gray-400 text-sm font-medium transition-all"
                            >
                                View Students <ChevronRight className="w-4 h-4 ml-1" />
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
