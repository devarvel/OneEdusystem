import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            role: 'SCHOOL_ADMIN' | 'CLASS_ADMIN' | 'STUDENT' | 'SUPER_ADMIN';
            schoolId: string;
            slug: string;
        } & DefaultSession["user"];
    }

    interface User {
        role: string;
        schoolId: string;
        slug: string;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        role: string;
        schoolId: string;
        slug: string;
    }
}
