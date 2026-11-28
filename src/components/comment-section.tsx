"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/avatar";
import { apiRequest } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";

export type CommentData = {
  id: string;
  content: string;
  createdAt: string | Date;
  author: { id: string; name: string; image: string | null };
};

type CommentSectionProps = {
  postId: string;
  initialComments: CommentData[];
  viewer: { id: string; isAdmin: boolean } | null;
};

export function CommentSection({ postId, initialComments, viewer }: CommentSectionProps) {
  const [comments, setComments] = useState(initialComments);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!content.trim()) return;

    setSubmitting(true);
    try {
      const comment = await apiRequest<CommentData>(`/api/posts/${postId}/comments`, "POST", {
        content,
      });
      setComments([comment, ...comments]);
      setContent("");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this comment?")) return;
    try {
      await apiRequest(`/api/comments/${id}`, "DELETE");
      setComments(comments.filter((comment) => comment.id !== id));
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  return (
    <section className="mt-12">
      <h2 className="mb-4 text-xl font-semibold">Comments ({comments.length})</h2>

      {viewer ? (
        <form onSubmit={onSubmit} className="mb-8 space-y-3">
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Share your thoughts…"
            rows={3}
            maxLength={1000}
            className="w-full rounded-lg border border-zinc-300 bg-white p-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          <button
            disabled={submitting || !content.trim()}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? "Posting…" : "Post comment"}
          </button>
        </form>
      ) : (
        <p className="mb-8 rounded-lg bg-zinc-100 p-4 text-sm text-zinc-600">
          <Link href="/sign-in" className="font-medium text-indigo-600 hover:underline">
            Sign in
          </Link>{" "}
          to join the discussion.
        </p>
      )}

      <ul className="space-y-6">
        {comments.map((comment) => (
          <li key={comment.id} className="flex gap-3">
            <Avatar name={comment.author.name} image={comment.author.image} size={36} />
            <div className="flex-1">
              <div className="flex items-center gap-2 text-sm">
                <Link href={`/u/${comment.author.id}`} className="font-medium hover:underline">
                  {comment.author.name}
                </Link>
                <span className="text-zinc-400">{formatDate(comment.createdAt)}</span>
                {viewer && (viewer.id === comment.author.id || viewer.isAdmin) && (
                  <button
                    onClick={() => onDelete(comment.id)}
                    className="ml-auto text-xs text-zinc-400 hover:text-red-600"
                  >
                    Delete
                  </button>
                )}
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-700">{comment.content}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
