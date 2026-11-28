import { NextResponse, type NextRequest } from "next/server";
import { handle, requireApiUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

// POST /api/posts/:id/like  — toggles a like
export const POST = handle(
  async (_request: NextRequest, { params }: RouteContext<"/api/posts/[id]/like">) => {
    const user = await requireApiUser();
    const { id: postId } = await params;
    const key = { userId_postId: { userId: user.id, postId } };

    const existing = await prisma.like.findUnique({ where: key });
    if (existing) {
      await prisma.like.delete({ where: key });
    } else {
      await prisma.like.create({ data: { userId: user.id, postId } });
    }

    const count = await prisma.like.count({ where: { postId } });
    return NextResponse.json({ liked: !existing, count });
  },
);
