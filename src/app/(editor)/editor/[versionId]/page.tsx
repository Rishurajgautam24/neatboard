import { notFound } from "next/navigation";
import { getVersionById } from "@/modules/version/version.service";
import { requireAuth } from "@/actions/auth.actions";
import { EditorClient } from "@/components/editor/editor-client";

interface EditorPageProps {
    params: Promise<{ versionId: string }>;
}

export default async function EditorPage({ params }: EditorPageProps) {
    const user = await requireAuth();
    const { versionId } = await params;

    const version = await getVersionById(versionId, user.id);

    if (!version) {
        notFound();
    }

    return <EditorClient version={version} />;
}
