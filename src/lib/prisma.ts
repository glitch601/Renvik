import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

function isPrismaClientCurrent(client: PrismaClient | undefined): client is PrismaClient {
  if (!client) return false;
  // Detect stale PrismaClient singletons kept alive across dev HMR after schema changes.
  return (
    "paymentGatewayConfig" in client &&
    "paymentSettings" in client &&
    "paymentTransaction" in client &&
    "courseEntitlement" in client &&
    "paymentWebhookEvent" in client &&
    "paymentAuditLog" in client &&
    "securityAuditLog" in client
  );
}

const existingClient = globalForPrisma.prisma;
export const prisma = isPrismaClientCurrent(existingClient)
  ? existingClient
  : createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
