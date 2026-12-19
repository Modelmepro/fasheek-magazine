import { PrismaClient } from "@prisma/client";
import { ConfigurationError, isDemoMode } from "@/lib/config";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim() && process.env.DIRECT_URL?.trim());
}

export function getPrisma(): PrismaClient {
  if (!hasDatabase()) {
    throw new ConfigurationError(
      "Veri Clearance requires DATABASE_URL and DIRECT_URL for Supabase PostgreSQL. Database access fails closed until both are set.",
      ["DATABASE_URL", "DIRECT_URL"].filter((name) => !process.env[name]?.trim()),
    );
  }

  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient();
  }
  return globalForPrisma.prisma;
}

export function getPrismaIfConfigured(): PrismaClient | null {
  if (!hasDatabase()) {
    if (isDemoMode()) return null;
    throw new ConfigurationError(
      "Veri Clearance requires DATABASE_URL and DIRECT_URL for Supabase PostgreSQL.",
      ["DATABASE_URL", "DIRECT_URL"].filter((name) => !process.env[name]?.trim()),
    );
  }
  return getPrisma();
}
