import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import NextAuth, { CredentialsSignin } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import argon2 from "argon2";
import { prisma } from "@/lib/prisma";
import { CURRENT_TERMS_VERSION } from "@/lib/brand";
import { signInSchema } from "@/lib/validators";
import {
  checkLoginRateLimit,
  clearFailedLogins,
  consumeSingleUseNonce,
  extractClientIp,
  recordFailedLogin,
} from "@/lib/rate-limit";
import { derivePurposeKey } from "@/lib/security-secrets";
import {
  createDeviceSession,
  isDeviceSessionActive,
  revokeDeviceSession,
} from "@/lib/sessions";
import { clearCourseProgressCacheCookie } from "@/lib/class-cookies";

const isProd = process.env.NODE_ENV === "production";
export const TERMS_INTENT_COOKIE = "ta_terms_intent";

class RateLimitedSignInError extends CredentialsSignin {
  code = "rate_limited";
}

class InvalidCredentialsError extends CredentialsSignin {
  code = "invalid_credentials";
}

// Precomputed valid argon2id hash used to equalize verification work when a user does not exist.
const DUMMY_PASSWORD_HASH =
  "$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHRzb21lc2FsdA$RdescudvJCsgt3ub+b+dWRWJTmaaJObG";

function getInternalProofSecret(): Buffer {
  return derivePurposeKey("otp-signin-proof");
}

/**
 * Generates a short-lived (30s), single-use HMAC-signed proof token used exclusively
 * on the server to sign a user in immediately after successful 6-digit OTP verification.
 */
export function createOtpSignInProof(userId: string): string {
  const exp = Date.now() + 30_000;
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = `${userId}.${exp}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", getInternalProofSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export async function verifyAndConsumeOtpSignInProof(
  proof: string,
): Promise<string | null> {
  const parts = proof.split(".");
  if (parts.length !== 4) return null;
  const [userId, expStr, nonce, providedSig] = parts;
  if (!userId || !expStr || !nonce || !providedSig) return null;
  if (!/^[0-9a-f]{32}$/i.test(nonce) || !/^[0-9a-f]{64}$/i.test(providedSig)) {
    return null;
  }

  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return null;

  const expectedSig = crypto
    .createHmac("sha256", getInternalProofSecret())
    .update(`${userId}.${expStr}.${nonce}`)
    .digest("hex");

  const a = Buffer.from(providedSig, "hex");
  const b = Buffer.from(expectedSig, "hex");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  const firstUse = await consumeSingleUseNonce("otp-signin-proof", nonce, 60);
  if (!firstUse) {
    return null;
  }

  return userId;
}

const googleClientId =
  process.env.AUTH_GOOGLE_ID?.trim() ||
  process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret =
  process.env.AUTH_GOOGLE_SECRET?.trim() ||
  process.env.GOOGLE_CLIENT_SECRET?.trim();

export const isGoogleAuthConfigured = Boolean(
  googleClientId && googleClientSecret,
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  trustHost: !isProd || process.env.AUTH_TRUST_HOST === "true",
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/auth",
    error: "/auth",
  },
  cookies: {
    sessionToken: {
      name: isProd
        ? "__Secure-authjs.session-token"
        : "authjs.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: isProd,
      },
    },
    callbackUrl: {
      name: isProd
        ? "__Secure-authjs.callback-url"
        : "authjs.callback-url",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: isProd,
      },
    },
    csrfToken: {
      name: isProd ? "__Host-authjs.csrf-token" : "authjs.csrf-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: isProd,
      },
    },
  },
  providers: [
    ...(googleClientId && googleClientSecret
      ? [
          Google({
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            authorization: {
              params: {
                prompt: "select_account",
              },
            },
            // Google only returns verified emails, so a student who registered
            // with email + password can also "Continue with Google" using the
            // same address. See the jwt callback below for the safety guard.
            allowDangerousEmailAccountLinking: true,
          }),
        ]
      : []),
    Credentials({
      name: "Email and Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        acceptTerms: { label: "Accept Terms", type: "text" },
        otpProof: { label: "OTP Proof", type: "text" },
      },
      async authorize(credentials, request) {
        // Path 1: Immediate post-OTP verification sign-in (server-minted short-lived proof)
        if (
          typeof credentials?.otpProof === "string" &&
          credentials.otpProof.length > 0
        ) {
          const verifiedUserId = await verifyAndConsumeOtpSignInProof(
            credentials.otpProof,
          );
          if (!verifiedUserId) {
            throw new InvalidCredentialsError();
          }

          const verifiedUser = await prisma.user.findUnique({
            where: { id: verifiedUserId },
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
              role: true,
              emailVerified: true,
              termsVersion: true,
            },
          });

          if (!verifiedUser || !verifiedUser.emailVerified) {
            throw new InvalidCredentialsError();
          }

          return {
            id: verifiedUser.id,
            name: verifiedUser.name,
            email: verifiedUser.email,
            image: verifiedUser.image,
            role: verifiedUser.role === "ADMIN" ? "ADMIN" : "USER",
            emailVerified: verifiedUser.emailVerified,
            termsVersion: verifiedUser.termsVersion,
          };
        }

        // Path 2: Standard email + password credentials sign-in
        const parsed = signInSchema.safeParse({
          email:
            typeof credentials?.email === "string" ? credentials.email : "",
          password:
            typeof credentials?.password === "string"
              ? credentials.password
              : "",
          acceptTerms:
            credentials?.acceptTerms === true ||
            credentials?.acceptTerms === "true",
        });

        if (!parsed.success) {
          throw new InvalidCredentialsError();
        }

        const { email, password } = parsed.data;
        const ip = extractClientIp(request.headers);

        const rateStatus = await checkLoginRateLimit(ip, email);
        if (!rateStatus.allowed) {
          throw new RateLimitedSignInError();
        }

        const user = await prisma.user.findUnique({
          where: { email },
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
            passwordHash: true,
            emailVerified: true,
            termsVersion: true,
          },
        });

        if (!user || !user.passwordHash) {
          await argon2.verify(DUMMY_PASSWORD_HASH, password).catch(() => false);
          await recordFailedLogin(ip, email);
          throw new InvalidCredentialsError();
        }

        const passwordValid = await argon2
          .verify(user.passwordHash, password)
          .catch(() => false);

        if (!passwordValid || !user.emailVerified) {
          await recordFailedLogin(ip, email);
          throw new InvalidCredentialsError();
        }

        await clearFailedLogins(ip, email);

        let updatedTermsVersion = user.termsVersion;
        if (user.termsVersion !== CURRENT_TERMS_VERSION) {
          await prisma.user.update({
            where: { id: user.id },
            data: {
              termsVersion: CURRENT_TERMS_VERSION,
              termsAcceptedAt: new Date(),
            },
          });
          updatedTermsVersion = CURRENT_TERMS_VERSION;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role === "ADMIN" ? "ADMIN" : "USER",
          emailVerified: user.emailVerified,
          termsVersion: updatedTermsVersion,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider === "google") {
        // Only allow Google accounts with a verified email address.
        return Boolean(profile?.email) && profile?.email_verified === true;
      }
      return true;
    },

    async jwt({ token, user, account, trigger }) {
      // Fresh sign-in: register device session and enforce max 6 active devices
      if (user?.id) {
        let resolvedTermsVersion = user.termsVersion ?? null;
        let resolvedRole: "USER" | "ADMIN" =
          user.role === "ADMIN" ? "ADMIN" : "USER";

        // Sync Google verification & terms acceptance BEFORE minting the JWT
        // so the initial session cookie immediately reflects the accepted terms.
        if (account?.provider === "google") {
          const cookieStore = await cookies();
          const termsIntent = cookieStore.get(TERMS_INTENT_COOKIE)?.value;
          const acceptedTermsNow = termsIntent === CURRENT_TERMS_VERSION;

          const existing = await prisma.user.findUnique({
            where: { id: user.id },
            select: {
              role: true,
              emailVerified: true,
              termsVersion: true,
              passwordHash: true,
            },
          });

          if (existing) {
            resolvedRole = existing.role === "ADMIN" ? "ADMIN" : "USER";
            resolvedTermsVersion = existing.termsVersion;
            const updateData: {
              emailVerified?: Date;
              passwordHash?: null;
              termsVersion?: string;
              termsAcceptedAt?: Date;
            } = {};

            if (!existing.emailVerified) {
              updateData.emailVerified = new Date();
              // A password set on a never-verified account may have been created by
              // someone else squatting this email. Drop it now that the real owner
              // proved ownership via Google.
              if (existing.passwordHash) {
                updateData.passwordHash = null;
              }
            }

            if (
              acceptedTermsNow &&
              existing.termsVersion !== CURRENT_TERMS_VERSION
            ) {
              updateData.termsVersion = CURRENT_TERMS_VERSION;
              updateData.termsAcceptedAt = new Date();
              resolvedTermsVersion = CURRENT_TERMS_VERSION;
            }

            if (Object.keys(updateData).length > 0) {
              await prisma.user.update({
                where: { id: user.id },
                data: updateData,
              });
            }
          }

          if (termsIntent) {
            try {
              cookieStore.delete(TERMS_INTENT_COOKIE);
            } catch {
              // Ignore if cookies are read-only in this context
            }
          }
        }

        const reqHeaders = await headers();
        const userAgent = reqHeaders.get("user-agent");
        const ip = extractClientIp(reqHeaders);

        const device = await createDeviceSession({
          userId: user.id,
          userAgent,
          ip,
        });

        token.userId = user.id;
        token.role = resolvedRole;
        token.sessionId = device.sessionId;
        token.revokedOldestSession = device.revokedOldest;
        token.termsVersion = resolvedTermsVersion;
        return token;
      }

      // Subsequent requests: validate device session has not been revoked
      if (
        typeof token.sessionId !== "string" ||
        typeof token.userId !== "string"
      ) {
        return null;
      }

      const active = await isDeviceSessionActive(token.sessionId);
      if (!active) {
        return null;
      }

      // Refresh terms status & role on update or missing fields
      if (
        trigger === "update" ||
        token.termsVersion !== CURRENT_TERMS_VERSION ||
        !token.role
      ) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.userId },
          select: { termsVersion: true, role: true },
        });
        token.termsVersion = dbUser?.termsVersion ?? null;
        token.role = dbUser?.role === "ADMIN" ? "ADMIN" : "USER";
      }

      return token;
    },

    async session({ session, token }) {
      if (typeof token.userId !== "string") {
        return session;
      }

      const termsVersion =
        typeof token.termsVersion === "string" ? token.termsVersion : null;

      session.user.id = token.userId;
      session.user.role = token.role === "ADMIN" ? "ADMIN" : "USER";
      session.user.termsVersion = termsVersion;
      session.user.requiresTermsAcceptance =
        termsVersion !== CURRENT_TERMS_VERSION;
      session.sessionId =
        typeof token.sessionId === "string" ? token.sessionId : undefined;
      session.revokedOldestSession = Boolean(token.revokedOldestSession);

      return session;
    },
  },
  events: {
    async signOut(message) {
      if ("token" in message && message.token?.sessionId) {
        await revokeDeviceSession(String(message.token.sessionId));
      }
      await clearCourseProgressCacheCookie();
    },
  },
});
