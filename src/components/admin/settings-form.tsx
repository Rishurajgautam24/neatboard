"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, CheckCircle } from "lucide-react";

interface SettingsFormProps {
  initialSettings: {
    id: string;
    platformName: string | null;
    supportEmail: string | null;
    defaultReferralPrice: number | null;
    maxReferrersPerUser: number | null;
    referralPriceEnabled: boolean | null;
    scrapeScheduleCron: string | null;
    emailNotificationsEnabled: boolean | null;
  } | null;
}

export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [formData, setFormData] = useState({
    supportEmail: initialSettings?.supportEmail || "",
    defaultReferralPrice: initialSettings?.defaultReferralPrice || 5000,
    maxReferrersPerUser: initialSettings?.maxReferrersPerUser || 3,
    referralPriceEnabled: initialSettings?.referralPriceEnabled ?? true,
    scrapeScheduleCron: initialSettings?.scrapeScheduleCron || "0 */6 * * *",
    emailNotificationsEnabled:
      initialSettings?.emailNotificationsEnabled ?? true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Failed to save settings");
        return;
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      router.refresh();
    } catch (error) {
      alert("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">
            Platform Information
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Platform Name
              </label>
              <input
                type="text"
                value={initialSettings?.platformName || "NeatBoard"}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50"
                disabled
              />
              <p className="text-xs text-slate-500 mt-1">Cannot be changed</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Support Email
              </label>
              <input
                type="email"
                value={formData.supportEmail}
                onChange={(e) =>
                  setFormData({ ...formData, supportEmail: e.target.value })
                }
                placeholder="support@example.com"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">
            Referral Settings
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Default Referral Price (cents)
              </label>
              <input
                type="number"
                value={formData.defaultReferralPrice}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    defaultReferralPrice: parseInt(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Max Referrers Per User
              </label>
              <input
                type="number"
                value={formData.maxReferrersPerUser}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    maxReferrersPerUser: parseInt(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="referralPriceEnabled"
                checked={formData.referralPriceEnabled}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    referralPriceEnabled: e.target.checked,
                  })
                }
                className="w-4 h-4 rounded border-slate-300"
              />
              <label
                htmlFor="referralPriceEnabled"
                className="text-sm text-slate-700"
              >
                Enable payment for referrals
              </label>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Scrape Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Scrape Schedule (Cron)
              </label>
              <input
                type="text"
                value={formData.scrapeScheduleCron}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    scrapeScheduleCron: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 font-mono"
              />
              <p className="text-xs text-slate-500 mt-1">
                Current: Every 6 hours (0 */6 * * *)
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Notifications</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="emailNotificationsEnabled"
                checked={formData.emailNotificationsEnabled}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    emailNotificationsEnabled: e.target.checked,
                  })
                }
                className="w-4 h-4 rounded border-slate-300"
              />
              <label
                htmlFor="emailNotificationsEnabled"
                className="text-sm text-slate-700"
              >
                Enable email notifications
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : saved ? (
            <CheckCircle className="w-4 h-4" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? "Saving..." : saved ? "Saved!" : "Save Settings"}
        </button>
      </div>
    </form>
  );
}
