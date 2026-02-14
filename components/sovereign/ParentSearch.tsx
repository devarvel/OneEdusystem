"use client";

import { useState } from "react";
import { globalSearchParents } from "@/actions/sovereign-parent";
import { Search, Loader2, User, Building } from "lucide-react";

export default function SovereignParentSearch() {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const res = await globalSearchParents(query);
        setResults(res.data);
        setHasSearched(true);
        setLoading(false);
    };

    return (
        <div>
            <form onSubmit={handleSearch} className="mb-8">
                <div className="relative max-w-xl">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search by email, phone, or name..."
                        className="w-full bg-[#090912] border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500 transition-colors"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white text-xs px-3 py-1.5 rounded-lg transition-colors"
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
                    </button>
                </div>
            </form>

            <div className="space-y-4">
                {results.length > 0 ? (
                    results.map(parent => (
                        <div key={parent._id} className="p-4 bg-[#090912] border border-white/5 rounded-xl flex items-center justify-between group hover:border-white/20 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400">
                                    <User className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white">{parent.lastName} {parent.firstName}</h3>
                                    <div className="flex items-center gap-3 text-xs text-gray-400">
                                        <span>{parent.email}</span>
                                        <span>{parent.phone}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-lg border border-white/5">
                                <Building className="w-3 h-3 text-gray-500" />
                                <span className="text-xs text-gray-300">
                                    {parent.schoolId?.name || 'Unknown School'}
                                </span>
                            </div>
                        </div>
                    ))
                ) : (
                    hasSearched && !loading && (
                        <div className="text-center py-12 text-gray-500 border border-dashed border-white/10 rounded-xl">
                            No parents found matching "{query}".
                        </div>
                    )
                )}
            </div>
        </div>
    );
}
