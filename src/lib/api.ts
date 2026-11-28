import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getCurrentUser, type CurrentUser } from "@/lib/session";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Throws a 401 if nobody is signed in. */
export async function requireApiUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "You must be signed in.");
  return user;
}

export function canManage(user: CurrentUser, ownerId: string) {
  return user.id === ownerId || user.role === "ADMIN";
}

/** Wraps a route handler and turns thrown errors into JSON responses. */
export function handle<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>,
) {
  return async (...args: Args) => {
    try {
      return await handler(...args);
    } catch (error) {
      if (error instanceof ApiError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
      }
      if (error instanceof ZodError) {
        return NextResponse.json(
          { error: error.issues[0]?.message ?? "Invalid input." },
          { status: 400 },
        );
      }
      console.error(error);
      return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
    }
  };
}
