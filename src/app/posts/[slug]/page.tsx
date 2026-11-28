import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { CommentSection } from "@/components/comment-section";
import { Markdown } from "@/components/markdown";
import { DeletePostButton, PostActions } from "@/components/post-actions";
import { getPostBySlug, getViewerState } from "@/lib/posts";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { formatDate, readingTime } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/posts/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post?.published) return { title: "Post not found" };

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  };
}

export default async function PostPage({ params }: PageProps<"/posts/[slug]">) {
  const { slug } = await params;
  const [post, viewer] = await Promise.all([getPostBySlug(slug), getCurrentUser()]);

  const isOwner = viewer?.id === post?.authorId;
  const canManage = isOwner || viewer?.role === "ADMIN";

  // Drafts are only visible to their author (and admins).
  if (!post || (!post.published && !canManage)) notFound();

  const [viewerState, comments] = await Promise.all([
    getViewerState(post.id, viewer?.id),
    prisma.comment.findMany({
      where: { postId: post.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        content: true,
        createdAt: true,
        author: { select: { id: true, name: true, image: true } },
      },
    }),
  ]);

  return (
    <article className="mx-auto max-w-3xl">
      {!post.published && (
        <p className="mb-6 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This is a draft. Only you can see it.
        </p>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {post.tags.map((tag) => (
          <Link
            key={tag.name}
            href={`/?tag=${tag.name}`}
            className="text-sm text-indigo-600 hover:underline"
          >
            #{tag.name}
          </Link>
        ))}
      </div>

      <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{post.title}</h1>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link href={`/u/${post.author.id}`} className="flex items-center gap-3">
          <Avatar name={post.author.name} image={post.author.image} size={44} />
          <div className="text-sm">
            <p className="font-medium">{post.author.name}</p>
            <p className="text-zinc-500">
              {formatDate(post.publishedAt ?? post.createdAt)} · {readingTime(post.content)} min read
            </p>
          </div>
        </Link>

        {canManage && (
          <div className="ml-auto flex items-center gap-4">
            <Link
              href={`/posts/${post.slug}/edit`}
              className="text-sm font-medium text-indigo-600 hover:underline"
            >
              Edit
            </Link>
            <DeletePostButton postId={post.id} redirectTo="/dashboard" />
          </div>
        )}
      </div>

      {post.coverImage && (
        <div className="relative mt-8 aspect-[2/1] overflow-hidden rounded-xl bg-zinc-100">
          <Image src={post.coverImage} alt="" fill priority sizes="768px" className="object-cover" />
        </div>
      )}

      <div className="mt-10">
        <Markdown content={post.content} />
      </div>

      {post.published && (
        <>
          <div className="mt-10 border-t border-zinc-200 pt-6">
            <PostActions
              postId={post.id}
              initialLikes={post._count.likes}
              initialLiked={viewerState.liked}
              initialBookmarked={viewerState.bookmarked}
              signedIn={Boolean(viewer)}
            />
          </div>

          <CommentSection
            postId={post.id}
            initialComments={comments}
            viewer={viewer && { id: viewer.id, isAdmin: viewer.role === "ADMIN" }}
          />
        </>
      )}
    </article>
  );
}
