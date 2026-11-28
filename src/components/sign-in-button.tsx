"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type SignInButtonProps = {
  callbackUrl?: string;
  large?: boolean;
};

export function SignInButton({ callbackUrl = "/", large = false }: SignInButtonProps) {
  const [loading, setLoading] = useState(false);

  async function signIn() {
    setLoading(true);
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: callbackUrl });
    if (error) {
      toast.error(error.message ?? "Could not sign in with Google.");
      setLoading(false);
    }
  }

  return (
    <button
      onClick={signIn}
      disabled={loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white font-medium text-zinc-800 shadow-sm hover:bg-zinc-50 disabled:opacity-60",
        large ? "w-full px-5 py-3" : "px-4 py-2 text-sm",
      )}
    >
      <GoogleIcon />
      {loading ? "Redirecting…" : "Sign in with Google"}
    </button>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
      />
    </svg>
  );
}
