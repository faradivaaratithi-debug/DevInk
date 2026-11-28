import { NextResponse, type NextRequest } from "next/server";
import { ApiError, canManage, handle, requireApiUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

// DELETE /api/comments/:id  — comment author or admin only
export const DELETE = handle(
  async (_request: NextRequest, { params }: RouteContext<"/api/comments/[id]">) => {
    const user = await requireApiUser();
    const { id } = await params;

    const comment = await prisma.comment.findUnique({ where: { id } });
    if (!comment) throw new ApiError(404, "Comment not found.");
    if (!canManage(user, comment.authorId)) throw new ApiError(403, "Not allowed.");

    await prisma.comment.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  },
);
