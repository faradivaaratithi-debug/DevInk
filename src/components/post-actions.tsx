"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { cn } from "@/lib/utils";

type PostActionsProps = {
  postId: string;
  initialLikes: number;
  initialLiked: boolean;
  initialBookmarked: boolean;
  signedIn: boolean;
};

export function PostActions({
  postId,
  initialLikes,
  initialLiked,
  initialBookmarked,
  signedIn,
}: PostActionsProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [likes, setLikes] = useState(initialLikes);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);

  function requireSignIn() {
    if (!signedIn) toast.info("Sign in to like or save posts.");
    return signedIn;
  }

  async function toggleLike() {
    if (!requireSignIn()) return;
    // Optimistic update, then sync with the server's answer.
    setLiked(!liked);
    setLikes(likes + (liked ? -1 : 1));
    try {
      const data = await apiRequest<{ liked: boolean; count: number }>(
        `/api/posts/${postId}/like`,
        "POST",
      );
      setLiked(data.liked);
      setLikes(data.count);
    } catch (error) {
      setLiked(liked);
      setLikes(likes);
      toast.error((error as Error).message);
    }
  }

  async function toggleBookmark() {
    if (!requireSignIn()) return;
    try {
      const data = await apiRequest<{ bookmarked: boolean }>(`/api/posts/${postId}/bookmark`, "POST");
      setBookmarked(data.bookmarked);
      toast.success(data.bookmarked ? "Saved to bookmarks" : "Removed from bookmarks");
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  const buttonClass =
    "inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition";

  return (
    <div className="flex gap-3">
      <button
        onClick={toggleLike}
        aria-pressed={liked}
        className={cn(
          buttonClass,
          liked
            ? "border-rose-200 bg-rose-50 text-rose-600"
            : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50",
        )}
      >
        {liked ? "♥" : "♡"} {likes}
      </button>
      <button
        onClick={toggleBookmark}
        aria-pressed={bookmarked}
        className={cn(
          buttonClass,
          bookmarked
            ? "border-indigo-200 bg-indigo-50 text-indigo-700"
            : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50",
        )}
      >
        {bookmarked ? "★ Saved" : "☆ Save"}
      </button>
    </div>
  );
}

export function DeletePostButton({ postId, redirectTo }: { postId: string; redirectTo?: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function onDelete() {
    if (!confirm("Delete this post? This cannot be undone.")) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/posts/${postId}`, "DELETE");
      toast.success("Post deleted");
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
      setDeleting(false);
    }
  }

  return (
    <button
      onClick={onDelete}
      disabled={deleting}
      className="text-sm font-medium text-red-600 hover:underline disabled:opacity-50"
    >
      {deleting ? "Deleting…" : "Delete"}
    </button>
  );
}
