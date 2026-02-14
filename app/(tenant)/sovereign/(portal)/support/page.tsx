import { auth } from "@/auth";
import { getTickets, updateTicketStatus } from "@/actions/sovereign-support";
import { MessageSquare, AlertCircle, CheckCircle2, Clock } from "lucide-react";

export default async function SovereignSupportPage() {
    const { data: tickets } = await getTickets();

    const statusColors: Record<string, string> = {
        'OPEN': 'text-blue-400 bg-blue-500/10 border-blue-500/20',
        'IN_PROGRESS': 'text-purple-400 bg-purple-500/10 border-purple-500/20',
        'RESOLVED': 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Support Center</h1>
                    <p className="text-gray-400">Manage help requests/tickets from schools.</p>
                </div>
            </div>

            <div className="bg-[#090912] border border-white/5 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-white/5">
                    <h3 className="text-lg font-bold text-white">Recent Tickets</h3>
                </div>
                <div className="divide-y divide-white/5">
                    {tickets && tickets.length > 0 ? (
                        tickets.map((ticket: any) => (
                            <div key={ticket._id} className="p-6 hover:bg-white/[0.02] transition-colors group">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-lg ${statusColors[ticket.status]}`}>
                                            <MessageSquare className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-white">{ticket.subject}</h4>
                                            <p className="text-sm text-gray-500">
                                                {ticket.schoolId?.name || 'Unknown School'} • {new Date(ticket.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <span className={`px-2 py-1 rounded text-xs font-medium border ${statusColors[ticket.status]}`}>
                                        {ticket.status}
                                    </span>
                                </div>
                                <p className="text-gray-400 text-sm ml-11 mb-4">
                                    {ticket.message}
                                </p>
                                <div className="flex items-center gap-2 ml-11">
                                    <form action={async () => {
                                        "use server";
                                        await updateTicketStatus(ticket._id, 'IN_PROGRESS');
                                    }}>
                                        <button className="text-xs text-purple-400 hover:text-white transition-colors flex items-center gap-1">
                                            <Clock className="w-3 h-3" /> Mark In Progress
                                        </button>
                                    </form>
                                    <span className="text-gray-600">|</span>
                                    <form action={async () => {
                                        "use server";
                                        await updateTicketStatus(ticket._id, 'RESOLVED');
                                    }}>
                                        <button className="text-xs text-emerald-400 hover:text-white transition-colors flex items-center gap-1">
                                            <CheckCircle2 className="w-3 h-3" /> Mark Resolved
                                        </button>
                                    </form>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-12 text-center text-gray-500">
                            No support tickets found.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
