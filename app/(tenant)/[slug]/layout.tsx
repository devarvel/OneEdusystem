import { ReactNode } from "react";
import connectToDatabase from "@/lib/db";
import School from "@/models/School";
import { notFound, redirect } from "next/navigation"; // Ensure redirect is imported
import { headers } from "next/headers"; // Import headers

// Define strict types for School status if needed, or infer from model
// Assuming School interface matches what we saw in models/School.ts

export default async function TenantLayout({
    children,
    params,
}: {
    children: ReactNode;
    params: Promise<{ slug: string }>;
}) {
    // Await params for Next.js 15
    const { slug } = await params;

    console.log(`[DEBUG] TenantLayout slug received: "${slug}"`);

    await connectToDatabase();

    // Fetch School
    const school = await School.findOne({ slug }).select("name logo primaryColor secondaryColor billingStatus termEndDate isSetupComplete"); // Added isSetupComplete

    console.log(`[DEBUG] TenantLayout School found:`, school ? school.name : "NULL");

    if (!school) {
        return notFound();
    }

    // 1. Maintenance / Billing Enforcement
    const now = new Date();
    const isMaintenance = false; // logic based on school.maintenanceMode if it existed
    const isLocked = school.billingStatus === 'LOCKED';
    const isGrace = school.billingStatus === 'GRACE'; // Could check dates

    if (isLocked) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 text-center p-4">
                <h1 className="text-3xl font-bold text-red-600 mb-2">Access Suspended</h1>
                <p className="text-gray-700 max-w-md">
                    The access to <strong>{school.name}</strong> has been suspended due to billing or policy enforcement.
                </p>
                <p className="text-sm text-gray-500 mt-4">Contact support@oneedu.com</p>
            </div>
        );
    }

    // 2. Onboarding Gate
    const headersList = await headers();
    const currentPathname = headersList.get("x-invoke-path") || "";
    const onboardingPath = `/${slug}/onboarding`;

    if (!school.isSetupComplete && !currentPathname.endsWith('/onboarding')) {
        redirect(onboardingPath);
    }

    // 3. Branding Injection
    // We can use inline styles or CSS variables
    const brandingStyles = {
        '--school-primary': school.primaryColor || '#000000',
        '--school-secondary': school.secondaryColor || '#ffffff',
    } as React.CSSProperties;

    return (
        <div style={brandingStyles} className="min-h-screen bg-gray-50">
            {/* Global Warning for Grace Period */}
            {isGrace && (
                <div className="bg-yellow-500 text-white text-center text-sm py-1 px-4">
                    Warning: Your subscription is in a grace period. Please settle pending invoices to avoid interruption.
                </div>
            )}

            {/* We could wrap this in a ThemeProvider if using Context */}
            <main>
                {children}
            </main>
        </div>
    );
}
