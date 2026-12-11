import prismaPkg from "@prisma/client";

// @prisma/client est un module CommonJS : import par défaut pour l'ESM
const { PrismaClient } = prismaPkg;

const globalForPrisma = globalThis as unknown as { prisma?: InstanceType<typeof PrismaClient> };

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"] });

globalForPrisma.prisma = prisma;
