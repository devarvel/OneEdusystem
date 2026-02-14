"use server";

import connectToDatabase from "@/lib/db";
import Ticket from "@/models/Ticket";
import School from "@/models/School"; // Populate
import { revalidatePath } from "next/cache";

export async function getTickets() {
    try {
        await connectToDatabase();
        const tickets = await Ticket.find({})
            .populate('schoolId', 'name')
            .sort({ createdAt: -1 });
        return { success: true, data: JSON.parse(JSON.stringify(tickets)) };
    } catch (error) {
        return { success: false, data: [] };
    }
}

export async function updateTicketStatus(id: string, status: string) {
    try {
        await connectToDatabase();
        await Ticket.findByIdAndUpdate(id, { status });
        revalidatePath("/sovereign/support");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Update failed" };
    }
}
