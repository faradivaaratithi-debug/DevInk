import { NextResponse, type NextRequest } from "next/server";
import { ApiError, canManage, handle, requireApiUser } from "@/lib/api";
import { connectTags } from "@/lib/posts";
import { prisma } from "@/lib/prisma";
import { makeExcerpt } from "@/lib/utils";
import { postUpdateSchema } from "@/lib/validations";

type Context = RouteContext<"/api/posts/[id]">;

/** Loads a post and checks that the signed-in user may change it. */
async function findManagedPost(id: string) {
  const user = await requireApiUser();
  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) throw new ApiError(404, "Post not found.");
  if (!canManage(user, post.authorId)) throw new ApiError(403, "Not allowed.");
  return post;
}

// GET /api/posts/:id
export const GET = handle(async (_request: NextRequest, { params }: Context) => {
  const { id } = await params;
  const post = await prisma.post.findFirst({
    where: { id, published: true },
    include: {
      author: { select: { id: true, name: true, image: true } },
      tags: { select: { name: true } },
      _count: { select: { likes: true, comments: true } },
    },
  });
  if (!post) throw new ApiError(404, "Post not found.");
  return NextResponse.json(post);
});

// PATCH /api/posts/:id  — author or admin only
export const PATCH = handle(async (request: NextRequest, { params }: Context) => {
  const { id } = await params;
  const existing = await findManagedPost(id);
  const input = postUpdateSchema.parse(await request.json());

  const post = await prisma.post.update({
    where: { id },
    data: {
      title: input.title,
      ...(input.content && { content: input.content, excerpt: makeExcerpt(input.content) }),
      ...(input.coverImage !== undefined && { coverImage: input.coverImage || null }),
      ...(input.published !== undefined && {
        published: input.published,
        publishedAt: input.published ? (existing.publishedAt ?? new Date()) : null,
      }),
      ...(input.tags && { tags: { set: [], ...connectTags(input.tags) } }),
    },
    select: { id: true, slug: true },
  });

  return NextResponse.json(post);
});

// DELETE /api/posts/:id  — author or admin only
export const DELETE = handle(async (_request: NextRequest, { params }: Context) => {
  const { id } = await params;
  await findManagedPost(id);
  await prisma.post.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
});
