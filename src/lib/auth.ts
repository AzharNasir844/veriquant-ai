import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { apiError } from "@/lib/api-response";

export const SESSION_COOKIE = "vq_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7; // 7 days

function secretKey() {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("NEXTAUTH_SECRET_MISSING");
  }
  return new TextEncoder().encode(secret);
}

/** Sign a JWT for this user and store it in an httpOnly cookie. */
export async function createSession(userId: string) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(secretKey());

  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

/** Returns the logged-in user's id, or null if there is no valid session. */
export async function getSessionUserId(): Promise<string | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

export function destroySession() {
  cookies().delete(SESSION_COOKIE);
}

/** Turn any thrown error into a clear JSON error. Full details go to the terminal. */
export function authServerError(err: unknown, route: string) {
  console.error(JSON.stringify({ level: "error", route, msg: (err as Error)?.message }));

  if ((err as Error)?.message === "NEXTAUTH_SECRET_MISSING") {
    return apiError("server_misconfigured", "Server is missing NEXTAUTH_SECRET. Add it to your .env file and restart.", 500);
  }
  if (err instanceof Prisma.PrismaClientInitializationError) {
    return apiError("database_unavailable", "Cannot reach the database. Check that MySQL is running and DATABASE_URL in .env is correct.", 503);
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") return apiError("email_taken", "An account with this email already exists.", 409);
    if (err.code === "P2021") return apiError("database_not_migrated", "Database tables are missing. Run: npx prisma migrate dev", 500);
  }
  return apiError("internal_error", "Something went wrong. Please try again.", 500);
}
