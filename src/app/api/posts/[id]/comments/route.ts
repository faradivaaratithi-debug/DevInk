import { NextResponse, type NextRequest } from "next/server";
import { ApiError, handle, requireApiUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { commentSchema } from "@/lib/validations";

type Context = RouteContext<"/api/posts/[id]/comments">;

const commentSelect = {
  id: true,
  content: true,
  createdAt: true,
  author: { select: { id: true, name: true, image: true } },
};

// GET /api/posts/:id/comments
export const GET = handle(async (_request: NextRequest, { params }: Context) => {
  const { id: postId } = await params;
  const comments = await prisma.comment.findMany({
    where: { postId },
    select: commentSelect,
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(comments);
});

// POST /api/posts/:id/comments
export const POST = handle(async (request: NextRequest, { params }: Context) => {
  const user = await requireApiUser();
  const { id: postId } = await params;
  const { content } = commentSchema.parse(await request.json());

  const post = await prisma.post.findFirst({ where: { id: postId, published: true } });
  if (!post) throw new ApiError(404, "Post not found.");

  const comment = await prisma.comment.create({
    data: { content, postId, authorId: user.id },
    select: commentSelect,
  });
  return NextResponse.json(comment, { status: 201 });
});
