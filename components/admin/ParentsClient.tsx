"use client";

import { useState } from "react";
import { createParent, searchStudents } from "@/actions/parent";
import { Plus, Search, User, X } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ParentsClient({ initialData, slug, schoolId }: { initialData: any[], slug: string, schoolId: string }) {
    const [isCreating, setIsCreating] = useState(false);
    const [loading, setLoading] = useState(false);
    const [studentQuery, setStudentQuery] = useState("");
    const [foundStudents, setFoundStudents] = useState<any[]>([]);
    const [selectedStudents, setSelectedStudents] = useState<any[]>([]);
    
    const router = useRouter();

    const handleSearch = async (val: string) => {
        setStudentQuery(val);
        if (val.length > 2) {
            const res = await searchStudents(schoolId, val);
            if (res.success) setFoundStudents(res.data);
        } else {
            setFoundStudents([]);
        }
    };

    const handleSelectStudent = (student: any) => {
        if (!selectedStudents.find(s => s._id === student._id)) {
            setSelectedStudents([...selectedStudents, student]);
        }
        setStudentQuery("");
        setFoundStudents([]);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.currentTarget);
        
        await createParent({
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            password: 'password123', // Default for now
            students: selectedStudents.map(s => s._id)
        });
        
        setLoading(false);
        setIsCreating(false);
        router.refresh();
    };

    return (
        <div className="p-8">
             <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Parents</h1>
                    <p className="text-gray-400">Manage parent accounts and link them to students.</p>
                </div>
                <button
                    onClick={() => setIsCreating(!isCreating)}
                    className="flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    {isCreating ? 'Cancel' : 'Register Parent'}
                </button>
            </div>

            {isCreating && (
                <form onSubmit={handleSubmit} className="mb-8 bg-white/5 border border-white/10 p-6 rounded-xl">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <input name="firstName" required className="bg-black/20 border border-white/10 rounded-lg p-3 text-white" placeholder="First Name" />
                        <input name="lastName" required className="bg-black/20 border border-white/10 rounded-lg p-3 text-white" placeholder="Last Name" />
                        <input name="email" required type="email" className="bg-black/20 border border-white/10 rounded-lg p-3 text-white" placeholder="Email Address" />
                        <input name="phone" required className="bg-black/20 border border-white/10 rounded-lg p-3 text-white" placeholder="Phone Number" />
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-400 mb-2">Link Students</label>
                        <div className="relative">
                            <input 
                                value={studentQuery}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white pl-10" 
                                placeholder="Search student by name or admission no..." 
                            />
                            <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />
                            
                            {foundStudents.length > 0 && (
                                <div className="absolute z-10 w-full mt-1 bg-gray-900 border border-white/10 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                                    {foundStudents.map(s => (
                                        <div key={s._id} onClick={() => handleSelectStudent(s)} className="p-3 hover:bg-white/10 cursor-pointer text-sm text-gray-300">
                                            {s.firstName} {s.lastName} ({s.admissionNo}) - {s.currentClass}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        
                        <div className="flex flex-wrap gap-2 mt-3">
                            {selectedStudents.map(s => (
                                <div key={s._id} className="flex items-center gap-2 bg-blue-600/20 text-blue-400 px-3 py-1 rounded-full text-sm border border-blue-600/30">
                                    {s.firstName} {s.lastName}
                                    <button type="button" onClick={() => setSelectedStudents(prev => prev.filter(x => x._id !== s._id))}>
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button disabled={loading} className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg">
                             {loading ? 'Saving...' : 'Create Account'}
                        </button>
                    </div>
                </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {initialData.map((parent) => (
                    <div key={parent._id} className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-gray-400">
                                <User className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white">{parent.firstName} {parent.lastName}</h3>
                                <p className="text-sm text-gray-500">{parent.email}</p>
                            </div>
                        </div>
                        
                        <div className="pt-4 border-t border-white/5">
                            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Children</p>
                            <div className="space-y-1">
                                {parent.students && parent.students.length > 0 ? (
                                    parent.students.map((s: any) => (
                                        <div key={s._id} className="text-sm text-gray-300 flex justify-between">
                                            <span>{s.firstName} {s.lastName}</span>
                                            <span className="text-gray-600">{s.currentClass}</span>
                                        </div>
                                    ))
                                ) : (
                                    <span className="text-xs text-gray-600 italic">No students linked</span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
