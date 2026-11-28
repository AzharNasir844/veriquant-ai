import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authServerError, getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Returns the current user, or { user: null } when logged out. */
export async function GET() {
  try {
    const id = await getSessionUserId();
    if (!id) return NextResponse.json({ user: null });
    const user = await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true } });
    return NextResponse.json({ user });
  } catch (err) {
    return authServerError(err, "/api/auth/me");
  }
}
