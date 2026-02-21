import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { SettingsForm } from "@/components/admin/settings-form";

export default async function AdminSettingsPage() {
  await requireAdmin();

  const settings = await prisma.platformSettings.findUnique({
    where: { id: "default" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">
          Settings
        </h1>
        <p className="text-slate-600">Platform configuration</p>
      </div>

      <SettingsForm initialSettings={settings} />
    </div>
  );
}
