import { PrismaClient } from "@prisma/client";

// One shared client. In dev, Next.js hot-reloads modules, so we cache it on globalThis
// to avoid opening a new database connection on every reload.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
