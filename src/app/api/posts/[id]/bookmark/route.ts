import { NextResponse, type NextRequest } from "next/server";
import { handle, requireApiUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

// POST /api/posts/:id/bookmark  — toggles a bookmark
export const POST = handle(
  async (_request: NextRequest, { params }: RouteContext<"/api/posts/[id]/bookmark">) => {
    const user = await requireApiUser();
    const { id: postId } = await params;
    const key = { userId_postId: { userId: user.id, postId } };

    const existing = await prisma.bookmark.findUnique({ where: key });
    if (existing) {
      await prisma.bookmark.delete({ where: key });
    } else {
      await prisma.bookmark.create({ data: { userId: user.id, postId } });
    }

    return NextResponse.json({ bookmarked: !existing });
  },
);
