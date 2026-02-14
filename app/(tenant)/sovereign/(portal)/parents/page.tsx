
import SovereignParentSearch from "@/components/sovereign/ParentSearch";

export default function SovereignParentsPage() {
    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Global Parent Lookup</h1>
                    <p className="text-gray-400">Find parent accounts across all tenant schools for support.</p>
                </div>
            </div>

            <SovereignParentSearch />
        </div>
    );
}
