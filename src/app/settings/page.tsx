import { ProfileForm } from "@/components/profile-form";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser("/settings");
  const profile = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { name: true, email: true, bio: true },
  });

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-zinc-600">Update how you appear to other readers.</p>
      </div>
      <ProfileForm name={profile.name} email={profile.email} bio={profile.bio} />
    </div>
  );
}
