import { NextResponse, type NextRequest } from "next/server";
import { handle, requireApiUser } from "@/lib/api";
import { connectTags, getPublishedPosts } from "@/lib/posts";
import { prisma } from "@/lib/prisma";
import { makeExcerpt, uniqueSlug } from "@/lib/utils";
import { postSchema } from "@/lib/validations";

// GET /api/posts?q=&tag=&page=  — public feed
export const GET = handle(async (request: NextRequest) => {
  const params = request.nextUrl.searchParams;
  const data = await getPublishedPosts({
    query: params.get("q") ?? undefined,
    tag: params.get("tag") ?? undefined,
    page: Math.max(1, Number(params.get("page")) || 1),
  });
  return NextResponse.json(data);
});

// POST /api/posts  — create a post
export const POST = handle(async (request: NextRequest) => {
  const user = await requireApiUser();
  const input = postSchema.parse(await request.json());

  const post = await prisma.post.create({
    data: {
      title: input.title,
      content: input.content,
      excerpt: makeExcerpt(input.content),
      coverImage: input.coverImage || null,
      slug: uniqueSlug(input.title),
      published: input.published,
      publishedAt: input.published ? new Date() : null,
      authorId: user.id,
      tags: connectTags(input.tags),
    },
    select: { id: true, slug: true },
  });

  return NextResponse.json(post, { status: 201 });
});
