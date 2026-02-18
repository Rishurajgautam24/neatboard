import { requireAuth, hasPasswordAccount } from "@/actions/auth.actions";
import { ProfileForm } from "@/components/profile/profile-form";
import { PasswordSection } from "@/components/profile/password-section";

export default async function ProfilePage() {
  const user = await requireAuth();
  const hasPassword = await hasPasswordAccount(user.id);

  return (
    <div className="max-w-2xl">
      {/* ── Page Title ── */}
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-ink">Profile</h1>
        <p className="text-graphite text-sm mt-1">
          Manage your account settings
        </p>
      </div>

      {/* ── Account Info ── */}
      <section className="mb-8">
        <h2 className="label-mono text-sm text-graphite mb-4">ACCOUNT</h2>
        <div className="border border-ash bg-paper p-6">
          <ProfileForm user={user} />
        </div>
      </section>

      {/* ── Password Section ── */}
      <section className="mb-8">
        <h2 className="label-mono text-sm text-graphite mb-4">PASSWORD</h2>
        <div className="border border-ash bg-paper p-6">
          <PasswordSection
            hasPassword={hasPassword}
            userId={user.id}
            email={user.email}
          />
        </div>
      </section>

      {/* ── Info ── */}
      <section>
        <h2 className="label-mono text-sm text-graphite mb-4">INFO</h2>
        <div className="border border-ash bg-paper p-6">
          <div className="space-y-4 text-sm text-graphite">
            <p>
              Your account was created via Google OAuth. You can set a password
              to also login with email.
            </p>
            <p className="text-xs">
              Need help? Contact{" "}
              <a
                href="mailto:rishujob24@gmail.com"
                className="text-signal hover:underline"
              >
                rishujob24@gmail.com
              </a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
