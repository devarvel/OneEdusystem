
"use client";

import { useState } from 'react';
import { UploadCloud } from 'lucide-react';

export default function BulkUploadPage() {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [report, setReport] = useState<any>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('term', '1st Term'); // TODO: Select dynamically
        formData.append('session', '2024/2025');

        try {
            const res = await fetch('/api/results/upload-zip', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();
            setReport(data);
        } catch (err) {
            console.error(err);
            alert("Upload failed");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">Bulk Result Upload</h1>

            <div className="bg-white p-8 rounded-xl shadow-sm border border-dashed border-2 border-gray-300 flex flex-col items-center justify-center text-center space-y-4">
                <div className="h-16 w-16 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600">
                    <UploadCloud size={32} />
                </div>

                <div>
                    <h3 className="text-lg font-medium">Upload Result ZIP</h3>
                    <p className="text-sm text-gray-500">
                        Must contain PDFs named by Admission Number.<br />
                        Strict Format: <code>ADMISSION_NO.pdf</code>
                    </p>
                </div>

                <input
                    type="file"
                    accept=".zip"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-slate-500
                     file:mr-4 file:py-2 file:px-4
                     file:rounded-full file:border-0
                     file:text-sm file:font-semibold
                     file:bg-indigo-50 file:text-indigo-700
                     hover:file:bg-indigo-100
                   "
                />

                <button
                    onClick={handleUpload}
                    disabled={!file || uploading}
                    className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium disabled:opacity-50 hover:bg-indigo-700 transition"
                >
                    {uploading ? 'Processing...' : 'Start Upload'}
                </button>
            </div>

            {report && (
                <div className="mt-8 bg-white p-6 rounded-xl shadow-sm border">
                    <h3 className="font-bold text-lg mb-4">Upload Report</h3>
                    <div className="grid grid-cols-3 gap-4 mb-4 text-center">
                        <div className="bg-green-50 p-3 rounded-lg border border-green-100">
                            <div className="text-sm text-green-600">Matched</div>
                            <div className="text-2xl font-bold text-green-700">{report.matched}</div>
                        </div>
                        <div className="bg-red-50 p-3 rounded-lg border border-red-100">
                            <div className="text-sm text-red-600">Failed / Skipped</div>
                            <div className="text-2xl font-bold text-red-700">{report.failed}</div>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                            <div className="text-sm text-gray-600">Total Files</div>
                            <div className="text-2xl font-bold text-gray-700">{report.total}</div>
                        </div>
                    </div>

                    {report.errors && report.errors.length > 0 && (
                        <div className="bg-red-50 p-4 rounded text-sm text-red-700 max-h-60 overflow-y-auto">
                            <strong>Errors:</strong>
                            <ul className="list-disc pl-5 mt-2 space-y-1">
                                {report.errors.map((e: any, i: number) => (
                                    <li key={i}>{e.file}: {e.error}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
