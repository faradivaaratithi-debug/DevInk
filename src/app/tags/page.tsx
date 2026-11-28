import Link from "next/link";
import { getPopularTags } from "@/lib/posts";

export const metadata = { title: "Tags" };

export default async function TagsPage() {
  const tags = await getPopularTags(100);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Tags</h1>
        <p className="text-zinc-600">Browse posts by topic.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {tags.map((tag) => (
          <Link
            key={tag.name}
            href={`/?tag=${tag.name}`}
            className="rounded-xl border border-zinc-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-sm"
          >
            <p className="font-semibold">#{tag.name}</p>
            <p className="text-sm text-zinc-500">
              {tag._count.posts} post{tag._count.posts === 1 ? "" : "s"}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
