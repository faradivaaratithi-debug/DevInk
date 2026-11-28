import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { SignInButton } from "@/components/sign-in-button";
import { UserMenu } from "@/components/user-menu";

export async function Navbar() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/80 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-xl font-bold tracking-tight">
            Dev<span className="text-indigo-600">Ink</span>
          </Link>
          <Link href="/tags" className="hidden text-sm text-zinc-600 hover:text-zinc-900 sm:block">
            Tags
          </Link>
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            <Link
              href="/write"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Write
            </Link>
            <UserMenu user={user} />
          </div>
        ) : (
          <SignInButton />
        )}
      </nav>
    </header>
  );
}
