export default function PlaceholderPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/10">
                <span className="text-2xl">🚧</span>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Coming Soon</h1>
            <p className="text-gray-400 max-w-md">
                This module is currently under active development as part of Phase 16: Scale & Domination.
            </p>
        </div>
    );
}
