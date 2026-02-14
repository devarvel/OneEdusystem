import connectToDatabase from "@/lib/db";
import School from "@/models/School";
import { notFound } from "next/navigation";
import SubscriptionManager from "@/components/sovereign/SubscriptionManager";

export default async function SovereignManageSchoolPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    await connectToDatabase();
    const school = await School.findById(id);

    if (!school) return notFound();

    // Serialize
    const serializedSchool = JSON.parse(JSON.stringify(school));

    return (
        <div className="max-w-2xl mx-auto p-6">
            <h1 className="text-2xl font-bold mb-6 text-white">Manage: {school.name}</h1>
            <p className="text-gray-400 mb-8">Override subscription settings and manage billing status.</p>

            <SubscriptionManager school={serializedSchool} />
        </div>
    );
}
