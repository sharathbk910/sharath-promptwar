import { PrismaClient } from "@prisma/client";
import path from "path";
import fs from "fs";

function getDatabaseUrl(): string {
  // 1. If explicit external DATABASE_URL is provided (e.g. Postgres / Supabase / Neon / Turso)
  if (
    process.env.DATABASE_URL &&
    !process.env.DATABASE_URL.startsWith("file:")
  ) {
    return process.env.DATABASE_URL;
  }

  // 2. In serverless / production environments (like Vercel / AWS Lambda), the filesystem
  // is read-only except /tmp. SQLite files must reside in /tmp for both read and write queries.
  const isServerless =
    process.env.VERCEL === "1" ||
    !!process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.NODE_ENV === "production";

  if (isServerless && process.platform !== "win32") {
    const tmpDbPath = "/tmp/dev.db";

    if (!fs.existsSync(tmpDbPath)) {
      const candidates = [
        path.join(process.cwd(), "prisma", "dev.db"),
        path.join(process.cwd(), "dev.db"),
        path.resolve("./prisma/dev.db"),
        path.resolve("./dev.db"),
      ];

      let copied = false;
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
          try {
            fs.copyFileSync(candidate, tmpDbPath);
            copied = true;
            break;
          } catch (e) {
            console.error("Error copying SQLite database to /tmp:", e);
          }
        }
      }

      if (!copied) {
        console.warn("Could not find pre-seeded dev.db, using empty /tmp/dev.db");
      }
    }

    return `file:${tmpDbPath}`;
  }

  // 3. Local development environment fallback
  const localDb = path.join(process.cwd(), "prisma", "dev.db");
  return process.env.DATABASE_URL || `file:${localDb}`;
}

const resolvedDbUrl = getDatabaseUrl();
process.env.DATABASE_URL = resolvedDbUrl;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: resolvedDbUrl,
      },
    },
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
