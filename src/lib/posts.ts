import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export const PAGE_SIZE = 6;

const cardSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  coverImage: true,
  publishedAt: true,
  createdAt: true,
  published: true,
  author: { select: { id: true, name: true, image: true } },
  tags: { select: { name: true } },
  _count: { select: { likes: true, comments: true } },
} satisfies Prisma.PostSelect;

export type PostCardData = Prisma.PostGetPayload<{ select: typeof cardSelect }>;

type FeedOptions = { query?: string; tag?: string; page?: number };

export async function getPublishedPosts({ query, tag, page = 1 }: FeedOptions) {
  const where: Prisma.PostWhereInput = {
    published: true,
    ...(tag && { tags: { some: { name: tag } } }),
    ...(query && {
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { content: { contains: query, mode: "insensitive" } },
      ],
    }),
  };

  const [posts, total] = await prisma.$transaction([
    prisma.post.findMany({
      where,
      select: cardSelect,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.post.count({ where }),
  ]);

  return { posts, total, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export function getPostBySlug(slug: string) {
  return prisma.post.findUnique({
    where: { slug },
    include: {
      author: { select: { id: true, name: true, image: true, bio: true } },
      tags: { select: { name: true } },
      _count: { select: { likes: true } },
    },
  });
}

export function getPostsByAuthor(authorId: string, includeDrafts = false) {
  return prisma.post.findMany({
    where: { authorId, ...(includeDrafts ? {} : { published: true }) },
    select: cardSelect,
    orderBy: { updatedAt: "desc" },
  });
}

export async function getBookmarkedPosts(userId: string) {
  const bookmarks = await prisma.bookmark.findMany({
    where: { userId, post: { published: true } },
    orderBy: { createdAt: "desc" },
    select: { post: { select: cardSelect } },
  });
  return bookmarks.map((b) => b.post);
}

export function getPopularTags(limit = 12) {
  return prisma.tag.findMany({
    where: { posts: { some: { published: true } } },
    select: { name: true, _count: { select: { posts: { where: { published: true } } } } },
    orderBy: { posts: { _count: "desc" } },
    take: limit,
  });
}

/** Whether the given user liked / bookmarked a post. */
export async function getViewerState(postId: string, userId?: string) {
  if (!userId) return { liked: false, bookmarked: false };
  const [like, bookmark] = await Promise.all([
    prisma.like.findUnique({ where: { userId_postId: { userId, postId } } }),
    prisma.bookmark.findUnique({ where: { userId_postId: { userId, postId } } }),
  ]);
  return { liked: Boolean(like), bookmarked: Boolean(bookmark) };
}

/** Prisma input that connects tags by name, creating new ones as needed. */
export function connectTags(tags: string[]) {
  return {
    connectOrCreate: [...new Set(tags)].map((name) => ({ where: { name }, create: { name } })),
  };
}
