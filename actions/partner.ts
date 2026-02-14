"use server";

import connectToDatabase from "@/lib/db";
import Partner from "@/models/Partner";
import { revalidatePath } from "next/cache";

export async function getPartners() {
    try {
        await connectToDatabase();
        const partners = await Partner.find({}).sort({ createdAt: -1 });
        return { success: true, data: JSON.parse(JSON.stringify(partners)) };
    } catch (error) {
        return { success: false, data: [] };
    }
}

export async function createPartner(data: any) {
    try {
        await connectToDatabase();
        await Partner.create(data);
        revalidatePath("/sovereign/partners");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Failed to create partner" };
    }
}

export async function deletePartner(id: string) {
    try {
        await connectToDatabase();
        await Partner.findByIdAndDelete(id);
        revalidatePath("/sovereign/partners");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Delete failed" };
    }
}
