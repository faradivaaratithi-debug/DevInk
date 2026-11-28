import { NextResponse, type NextRequest } from "next/server";
import { handle, requireApiUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { profileSchema } from "@/lib/validations";

const profileSelect = { id: true, name: true, email: true, image: true, bio: true, role: true };

// GET /api/me  — the signed-in user's profile
export const GET = handle(async () => {
  const user = await requireApiUser();
  const profile = await prisma.user.findUnique({ where: { id: user.id }, select: profileSelect });
  return NextResponse.json(profile);
});

// PATCH /api/me  — update name and bio
export const PATCH = handle(async (request: NextRequest) => {
  const user = await requireApiUser();
  const { name, bio } = profileSchema.parse(await request.json());

  const profile = await prisma.user.update({
    where: { id: user.id },
    data: { name, bio: bio || null },
    select: profileSelect,
  });
  return NextResponse.json(profile);
});
