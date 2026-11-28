"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";

type ProfileFormProps = { name: string; bio: string | null; email: string };

const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export function ProfileForm(props: ProfileFormProps) {
  const router = useRouter();
  const [name, setName] = useState(props.name);
  const [bio, setBio] = useState(props.bio ?? "");
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/api/me", "PATCH", { name, bio });
      toast.success("Profile updated");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-xl border border-zinc-200 bg-white p-6">
      <label className="block space-y-1 text-sm">
        <span className="font-medium text-zinc-700">Email</span>
        <input value={props.email} disabled className={`${inputClass} bg-zinc-100 text-zinc-500`} />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium text-zinc-700">Display name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} required className={inputClass} />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium text-zinc-700">Bio</span>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          maxLength={200}
          placeholder="Tell readers a little about yourself"
          className={inputClass}
        />
        <span className="block text-right text-xs text-zinc-400">{bio.length}/200</span>
      </label>
      <button
        disabled={saving}
        className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
