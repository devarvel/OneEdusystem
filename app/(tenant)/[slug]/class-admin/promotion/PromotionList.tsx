
"use client";

import { useState } from 'react';
import { updatePromotionStatus, promoteStudents } from '@/actions/promotion';
import clsx from 'clsx';

export default function PromotionList({ clientStudents }: { clientStudents: any[] }) {
    const [students, setStudents] = useState(clientStudents);
    const [filterClass, setFilterClass] = useState('ALL');
    const [saving, setSaving] = useState<string | null>(null);

    const classes = Array.from(new Set(students.map(s => s.currentClass)));

    const filtered = filterClass === 'ALL'
        ? students
        : students.filter(s => s.currentClass === filterClass);

    const handleStatusChange = async (studentId: string, newStatus: string) => {
        setSaving(studentId);

        // Optimistic Update
        setStudents(prev => prev.map(s => s._id === studentId ? { ...s, promotionStatus: newStatus } : s));

        const res = await updatePromotionStatus(studentId, newStatus);

        if (!res.success) {
            // Revert
            alert("Failed to update status");
            // Reload page or revert state logic here
        }

        setSaving(null);
    };

    return (
        <div>
            <div className="mb-6 flex gap-4 items-center">
                <label className="font-medium text-gray-700">Filter by Class:</label>
                <select
                    value={filterClass}
                    onChange={(e) => setFilterClass(e.target.value)}
                    className="border rounded px-3 py-2 bg-white"
                >
                    <option value="ALL">All Classes</option>
                    {classes.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>

            <table className="w-full text-left">
                <thead className="bg-gray-50 border-b">
                    <tr>
                        <th className="px-4 py-3">Admission No</th>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Current Class</th>
                        <th className="px-4 py-3 text-center">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {filtered.map(student => (
                        <tr key={student._id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-mono text-sm">{student.admissionNo}</td>
                            <td className="px-4 py-3 font-medium">{student.lastName} {student.firstName}</td>
                            <td className="px-4 py-3">{student.currentClass}</td>
                            <td className="px-4 py-3 text-center flex justify-center gap-2">
                                <button
                                    onClick={() => handleStatusChange(student._id, 'READY')}
                                    className={clsx(
                                        "px-3 py-1 rounded-full text-xs font-bold transition",
                                        student.promotionStatus === 'READY'
                                            ? "bg-green-100 text-green-700 border border-green-200"
                                            : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                                    )}
                                >
                                    READY
                                </button>
                                <button
                                    onClick={() => handleStatusChange(student._id, 'REPEAT')}
                                    className={clsx(
                                        "px-3 py-1 rounded-full text-xs font-bold transition",
                                        student.promotionStatus === 'REPEAT'
                                            ? "bg-red-100 text-red-700 border border-red-200"
                                            : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                                    )}
                                >
                                    REPEAT
                                </button>
                                {saving === student._id && <span className="text-xs text-indigo-500 animate-pulse">Saving...</span>}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="mt-8 p-4 bg-indigo-50 border border-indigo-100 rounded-lg flex justify-between items-center">
                <div>
                    <h3 className="font-bold text-indigo-900">Execute Promotion</h3>
                    <p className="text-sm text-indigo-700">Move all <strong>READY</strong> students to their next class.</p>
                </div>
                <button
                    onClick={async () => {
                        if (!confirm("Are you sure? This will move all READY students to their next class.")) return;
                        setSaving('BULK');
                        // Filter Logic: Promote ALL READY visible? Or ALL READY in DB?
                        // UI implies we might just send IDs of visible ready students.
                        const readyIds = students.filter(s => s.promotionStatus === 'READY').map(s => s._id);
                        await promoteStudents(readyIds);
                        setSaving(null);
                        alert("Promotion Complete!");
                        window.location.reload();
                    }}
                    disabled={saving !== null}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50"
                >
                    {saving === 'BULK' ? 'Processing...' : 'Promote All Ready'}
                </button>
            </div>
        </div>
    );
}
