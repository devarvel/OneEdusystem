
import { z } from "zod";

export const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1, "Password is required"),
    slug: z.string().min(1, "School slug is required"),
});

export const createStudentSchema = z.object({
    firstName: z.string().min(2, "First name must be at least 2 chars"),
    lastName: z.string().min(2, "Last name must be at least 2 chars"),
    currentClass: z.string(),
    admissionNo: z.string().min(1, "Admission Number is required"),
});

export const createBlogPostSchema = z.object({
    title: z.string().min(3, "Title too short"),
    content: z.string().min(10, "Content too short"),
    isPublished: z.boolean().optional()
});

export const promoteStudentsSchema = z.object({
    studentIds: z.array(z.string().min(1)),
});
