import Link from "next/link";
import { Suspense } from "react";
import { Pagination } from "@/components/pagination";
import { PostGrid } from "@/components/post-card";
import { SearchBar } from "@/components/search-bar";
import { getPopularTags, getPublishedPosts } from "@/lib/posts";
import { cn } from "@/lib/utils";

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : undefined;
  const tag = typeof params.tag === "string" ? params.tag : undefined;
  const page = Math.max(1, Number(params.page) || 1);

  const [{ posts, total, totalPages }, tags] = await Promise.all([
    getPublishedPosts({ query: q, tag, page }),
    getPopularTags(),
  ]);

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-4xl font-bold tracking-tight">
          {tag ? `#${tag}` : q ? `Results for “${q}”` : "Latest posts"}
        </h1>
        <p className="text-zinc-600">
          {tag || q
            ? `${total} post${total === 1 ? "" : "s"} found.`
            : "Articles, tutorials and stories from the developer community."}
        </p>
      </section>

      <Suspense>
        <SearchBar />
      </Suspense>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Link
            href="/"
            className={cn(
              "rounded-full border px-3 py-1 text-sm",
              !tag ? "border-indigo-600 bg-indigo-600 text-white" : "border-zinc-300 bg-white hover:bg-zinc-50",
            )}
          >
            All
          </Link>
          {tags.map((t) => (
            <Link
              key={t.name}
              href={`/?tag=${t.name}`}
              className={cn(
                "rounded-full border px-3 py-1 text-sm",
                tag === t.name
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-zinc-300 bg-white hover:bg-zinc-50",
              )}
            >
              #{t.name}
            </Link>
          ))}
        </div>
      )}

      <PostGrid posts={posts} empty="No posts found. Try a different search." />
      <Pagination page={page} totalPages={totalPages} searchParams={{ q, tag }} />
    </div>
  );
}
