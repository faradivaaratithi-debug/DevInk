import Link from "next/link";
import { PostGrid } from "@/components/post-card";
import { DeletePostButton } from "@/components/post-actions";
import { getBookmarkedPosts, getPostsByAuthor } from "@/lib/posts";
import { requireUser } from "@/lib/session";
import { cn, formatDate } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const user = await requireUser("/dashboard");
  const { tab } = await searchParams;
  const showBookmarks = tab === "bookmarks";

  const [posts, bookmarks] = await Promise.all([
    getPostsByAuthor(user.id, true),
    getBookmarkedPosts(user.id),
  ]);

  const published = posts.filter((post) => post.published);
  const totalLikes = posts.reduce((sum, post) => sum + post._count.likes, 0);
  const totalComments = posts.reduce((sum, post) => sum + post._count.comments, 0);

  const stats = [
    { label: "Published", value: published.length },
    { label: "Drafts", value: posts.length - published.length },
    { label: "Likes received", value: totalLikes },
    { label: "Comments received", value: totalComments },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-zinc-600">Welcome back, {user.name.split(" ")[0]}.</p>
        </div>
        <Link
          href="/write"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          New post
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-zinc-200 bg-white p-4">
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-zinc-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-6 border-b border-zinc-200 text-sm font-medium">
        {[
          { href: "/dashboard", label: `My posts (${posts.length})`, active: !showBookmarks },
          { href: "/dashboard?tab=bookmarks", label: `Bookmarks (${bookmarks.length})`, active: showBookmarks },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "-mb-px border-b-2 pb-3",
              item.active ? "border-indigo-600 text-indigo-600" : "border-transparent text-zinc-500",
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {showBookmarks ? (
        <PostGrid posts={bookmarks} empty="You haven't saved any posts yet." />
      ) : posts.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-zinc-500">
          You haven&apos;t written anything yet.{" "}
          <Link href="/write" className="font-medium text-indigo-600 hover:underline">
            Write your first post
          </Link>
        </p>
      ) : (
        <ul className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white">
          {posts.map((post) => (
            <li key={post.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <Link href={`/posts/${post.slug}`} className="font-medium hover:text-indigo-600">
                  {post.title}
                </Link>
                <p className="text-sm text-zinc-500">
                  {post.published ? `Published ${formatDate(post.publishedAt!)}` : "Draft"} · ♥{" "}
                  {post._count.likes} · 💬 {post._count.comments}
                </p>
              </div>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-medium",
                  post.published ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700",
                )}
              >
                {post.published ? "Published" : "Draft"}
              </span>
              <Link
                href={`/posts/${post.slug}/edit`}
                className="text-sm font-medium text-indigo-600 hover:underline"
              >
                Edit
              </Link>
              <DeletePostButton postId={post.id} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
