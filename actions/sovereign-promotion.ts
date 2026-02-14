"use server";

import connectToDatabase from "@/lib/db";
import Coupon from "@/models/Coupon";
import { revalidatePath } from "next/cache";

export async function getCoupons() {
    try {
        await connectToDatabase();
        const coupons = await Coupon.find({}).sort({ createdAt: -1 });
        return { success: true, data: JSON.parse(JSON.stringify(coupons)) };
    } catch (error) {
        return { success: false, data: [] };
    }
}

export async function createCoupon(formData: FormData) {
    try {
        await connectToDatabase();
        const code = formData.get("code") as string;
        const discountPercentage = Number(formData.get("discountPercentage"));
        const validUntil = new Date(formData.get("validUntil") as string);
        const description = formData.get("description") as string;

        await Coupon.create({
            code,
            discountPercentage,
            validUntil,
            description
        });

        revalidatePath("/sovereign/promotions");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Creation failed" };
    }
}

export async function deleteCoupon(id: string) {
    try {
        await connectToDatabase();
        await Coupon.findByIdAndDelete(id);
        revalidatePath("/sovereign/promotions");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Deletion failed" };
    }
}
