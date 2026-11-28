"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Markdown } from "@/components/markdown";
import { apiRequest } from "@/lib/api-client";
import { cn } from "@/lib/utils";

export type EditablePost = {
  id: string;
  title: string;
  content: string;
  coverImage: string | null;
  published: boolean;
  tags: string[];
};

const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export function PostEditor({ post }: { post?: EditablePost }) {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [coverImage, setCoverImage] = useState(post?.coverImage ?? "");
  const [tags, setTags] = useState(post?.tags.join(", ") ?? "");
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [saving, setSaving] = useState(false);

  async function save(published: boolean) {
    setSaving(true);
    const body = {
      title,
      content,
      coverImage,
      published,
      tags: tags
        .split(",")
        .map((tag) => tag.trim().replace(/^#/, ""))
        .filter(Boolean),
    };

    try {
      const saved = post
        ? await apiRequest<{ slug: string }>(`/api/posts/${post.id}`, "PATCH", body)
        : await apiRequest<{ slug: string }>("/api/posts", "POST", body);

      toast.success(published ? "Post published!" : "Draft saved");
      router.push(published ? `/posts/${saved.slug}` : "/dashboard");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
      setSaving(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    save(true);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Post title"
        required
        className="w-full bg-transparent text-3xl font-bold outline-none placeholder:text-zinc-300 sm:text-4xl"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">Tags (comma separated, max 5)</span>
          <input
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            placeholder="react, nextjs, webdev"
            className={inputClass}
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">Cover image URL (optional)</span>
          <input
            value={coverImage}
            onChange={(event) => setCoverImage(event.target.value)}
            placeholder="https://images.unsplash.com/…"
            type="url"
            className={inputClass}
          />
        </label>
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-300 bg-white">
        <div className="flex border-b border-zinc-200 bg-zinc-50 text-sm">
          {(["write", "preview"] as const).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setTab(name)}
              className={cn(
                "px-4 py-2.5 font-medium capitalize",
                tab === name ? "border-b-2 border-indigo-600 text-indigo-600" : "text-zinc-500",
              )}
            >
              {name}
            </button>
          ))}
          <span className="ml-auto self-center pr-4 text-xs text-zinc-400">Markdown supported</span>
        </div>

        {tab === "write" ? (
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Write your post in Markdown…"
            required
            rows={18}
            className="block w-full resize-y p-4 font-mono text-sm outline-none"
          />
        ) : (
          <div className="min-h-[26rem] p-6">
            {content.trim() ? (
              <Markdown content={content} />
            ) : (
              <p className="text-sm text-zinc-400">Nothing to preview yet.</p>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => save(false)}
          disabled={saving}
          className="rounded-lg border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium hover:bg-zinc-50 disabled:opacity-50"
        >
          {post?.published ? "Unpublish" : "Save draft"}
        </button>
        <button
          disabled={saving}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {saving ? "Saving…" : post?.published ? "Update" : "Publish"}
        </button>
      </div>
    </form>
  );
}
