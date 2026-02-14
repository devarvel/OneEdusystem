
"use server";

import connectToDatabase from "@/lib/db";
import BlogPost from '@/models/BlogPost';
import { auth } from '@/auth';
import { revalidatePath } from "next/cache";

import { createBlogPostSchema } from "@/lib/validations";

import { uploadToCloudinary } from "@/lib/cloudinary";

export async function createBlogPost(slug: string, formData: FormData) {
    const session = await auth();
    if (!session || session.user.slug !== slug) return { error: "Unauthorized" };

    // Zod Validation
    const rawData = {
        title: formData.get("title"),
        content: formData.get("content"),
        isPublished: formData.get("isPublished") === 'on'
    };

    const validatedFields = createBlogPostSchema.safeParse(rawData);

    if (!validatedFields.success) {
        return { error: validatedFields.error.flatten().fieldErrors };
    }

    const { title, content, isPublished } = validatedFields.data;

    // Handle File Uploads
    const images: string[] = [];
    const documents: { name: string; url: string }[] = [];

    try {
        // Upload Images
        const imageFiles = formData.getAll("images") as File[];
        for (const file of imageFiles) {
            if (file.size > 0 && file.type.startsWith("image/")) {
                const upload = await uploadToCloudinary(file, "blog-images");
                images.push(upload.secure_url);
            }
        }

        // Upload Documents
        const docFiles = formData.getAll("documents") as File[];
        for (const file of docFiles) {
            if (file.size > 0) {
                // Check if it's a doc (optional strict check)
                const upload = await uploadToCloudinary(file, "blog-docs");
                documents.push({
                    name: file.name,
                    url: upload.secure_url
                });
            }
        }
    } catch (uploadError) {
        console.error("Upload failed", uploadError);
        return { error: "Failed to upload files" };
    }

    await connectToDatabase();

    // Simple slug generator
    const postSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    // Set expiration to 7 days from now
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    try {
        await BlogPost.create({
            schoolId: session.user.schoolId as any,
            title,
            slug: postSlug,
            content,
            author: session.user.name || 'Admin',
            isPublished,
            images,
            documents,
            expiresAt
        });

        // Audit
        await import("@/lib/audit").then(m => m.logAction({
            userId: session.user.email || 'UNKNOWN',
            schoolId: session.user.schoolId as any,
            action: 'CREATE_BLOG_POST',
            details: { title, slug: postSlug, imagesCount: images.length, docsCount: documents.length },
            ipAddress: 'UNKNOWN'
        }));

        revalidatePath(`/${slug}/admin/blog`);
        return { success: true };
    } catch (e) {
        console.error(e);
        return { error: "Failed to create post" };
    }
}

