"use server";

import connectToDatabase from "@/lib/db";
import Parent from "@/models/Parent";
import School from "@/models/School"; // To populate school name?

export async function globalSearchParents(query: string) {
    try {
        await connectToDatabase();
        if (!query || query.length < 3) return { success: true, data: [] };

        // Search by email, phone, or name
        const parents = await Parent.find({
            $or: [
                { email: { $regex: query, $options: 'i' } },
                { phone: { $regex: query, $options: 'i' } },
                { lastName: { $regex: query, $options: 'i' } }
            ]
        }).limit(20).populate('schoolId', 'name slug email'); // Populate school details

        return { success: true, data: JSON.parse(JSON.stringify(parents)) };
    } catch (error) {
        return { success: false, data: [] };
    }
}
