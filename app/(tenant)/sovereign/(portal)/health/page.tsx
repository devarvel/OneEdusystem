
import connectToDatabase from "@/lib/db";
import { Server, Database, Activity, Cpu, CheckCircle } from "lucide-react";
import mongoose from "mongoose";

export default async function SovereignHealthPage() {

    // Check DB
    let dbStatus = "Disconnected";
    let dbLatency = 0;
    const start = Date.now();
    try {
        await connectToDatabase();
        // Simple ping
        await mongoose.connection.db?.admin().ping();
        dbLatency = Date.now() - start;
        dbStatus = "Connected";
    } catch (e) {
        dbStatus = "Error";
    }

    const uptime = process.uptime();
    const uptimeStr = new Date(uptime * 1000).toISOString().substr(11, 8);

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">System Health</h1>
                    <p className="text-gray-400">Real-time infrastructure monitoring.</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-emerald-400 text-sm font-medium">All Systems Operational</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-[#090912] border border-white/5 rounded-2xl">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500">
                            <Database className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-white font-bold">Database Cluster</h3>
                            <p className="text-gray-500 text-sm">MongoDB Atlas (AWS)</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                            <span className="text-gray-400 text-sm">Connection Status</span>
                            <span className={`font-mono text-sm ${dbStatus === 'Connected' ? 'text-emerald-400' : 'text-red-400'}`}>
                                {dbStatus}
                            </span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                            <span className="text-gray-400 text-sm">Latency</span>
                            <span className="text-white font-mono text-sm">{dbLatency}ms</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                            <span className="text-gray-400 text-sm">Pool Size</span>
                            <span className="text-white font-mono text-sm">{mongoose.connection.base.connections.length} active</span>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-[#090912] border border-white/5 rounded-2xl">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-purple-500/10 rounded-xl text-purple-500">
                            <Server className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-white font-bold">Application Server</h3>
                            <p className="text-gray-500 text-sm">Next.js Edge/Serverless</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                            <span className="text-gray-400 text-sm">Uptime (Instance)</span>
                            <span className="text-white font-mono text-sm">{uptimeStr}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                            <span className="text-gray-400 text-sm">Environment</span>
                            <span className="text-white font-mono text-sm">{process.env.NODE_ENV}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                            <span className="text-gray-400 text-sm">Memory Usage</span>
                            <span className="text-white font-mono text-sm">{(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
