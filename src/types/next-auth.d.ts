import type { DefaultSession } from "next-auth";

export type UserRole = "USER" | "ADMIN";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      termsVersion: string | null;
      requiresTermsAcceptance: boolean;
    } & DefaultSession["user"];
    sessionId?: string;
    revokedOldestSession?: boolean;
  }

  interface User {
    role?: UserRole;
    termsVersion?: string | null;
    emailVerified?: Date | null;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    userId?: string;
    role?: UserRole;
    sessionId?: string;
    termsVersion?: string | null;
    revokedOldestSession?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string;
    role?: UserRole;
    sessionId?: string;
    termsVersion?: string | null;
    revokedOldestSession?: boolean;
  }
}
