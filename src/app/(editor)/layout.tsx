import { requireAuth } from "@/actions/auth.actions";

export default async function EditorLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    await requireAuth();

    return <>{children}</>;
}
