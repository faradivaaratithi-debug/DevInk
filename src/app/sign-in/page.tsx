import { redirect } from "next/navigation";
import { SignInButton } from "@/components/sign-in-button";
import { getCurrentUser } from "@/lib/session";

export const metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const { callbackUrl } = await searchParams;
  // Only allow redirects back into this site.
  const target = typeof callbackUrl === "string" && callbackUrl.startsWith("/") ? callbackUrl : "/";

  if (await getCurrentUser()) redirect(target);

  return (
    <div className="mx-auto mt-10 max-w-sm space-y-6 rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Welcome to DevInk</h1>
        <p className="text-sm text-zinc-600">
          Sign in to write posts, leave comments and save articles for later.
        </p>
      </div>
      <SignInButton callbackUrl={target} large />
      <p className="text-xs text-zinc-400">We only use your name, email and profile picture.</p>
    </div>
  );
}
