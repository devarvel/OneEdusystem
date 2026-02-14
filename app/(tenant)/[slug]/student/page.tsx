
import { redirect } from "next/navigation";

export default async function StudentIndexPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    redirect(`/${slug}/student/dashboard`);
}
