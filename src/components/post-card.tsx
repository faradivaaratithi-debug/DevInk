import Image from "next/image";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import type { PostCardData } from "@/lib/posts";
import { formatDate } from "@/lib/utils";

export function PostCard({ post }: { post: PostCardData }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition hover:shadow-md">
      {post.coverImage && (
        <Link href={`/posts/${post.slug}`} className="relative aspect-[2/1] bg-zinc-100">
          <Image
            src={post.coverImage}
            alt=""
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </Link>
      )}

      <div className="flex flex-1 flex-col gap-3 p-5">
        <Link href={`/u/${post.author.id}`} className="flex items-center gap-2 text-sm">
          <Avatar name={post.author.name} image={post.author.image} size={24} />
          <span className="font-medium text-zinc-700">{post.author.name}</span>
          <span className="text-zinc-400">·</span>
          <time className="text-zinc-500">{formatDate(post.publishedAt ?? post.createdAt)}</time>
        </Link>

        <Link href={`/posts/${post.slug}`} className="group">
          <h2 className="text-lg font-semibold leading-snug group-hover:text-indigo-600">
            {post.title}
          </h2>
          <p className="mt-1 line-clamp-2 text-sm text-zinc-600">{post.excerpt}</p>
        </Link>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          {post.tags.map((tag) => (
            <Link
              key={tag.name}
              href={`/?tag=${tag.name}`}
              className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 hover:bg-indigo-50 hover:text-indigo-700"
            >
              #{tag.name}
            </Link>
          ))}
          <span className="ml-auto flex gap-3 text-xs text-zinc-500">
            <span>♥ {post._count.likes}</span>
            <span>💬 {post._count.comments}</span>
          </span>
        </div>
      </div>
    </article>
  );
}

export function PostGrid({ posts, empty }: { posts: PostCardData[]; empty: string }) {
  if (posts.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-zinc-500">
        {empty}
      </p>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
