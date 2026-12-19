import { z } from "zod";

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;

export function sanitizePlainText(value: string): string {
  return value.replace(CONTROL_CHARS_RE, "").replace(/\s+/g, " ").trim();
}

export const emailSchema = z
  .string()
  .transform((val) => val.trim().toLowerCase())
  .pipe(
    z
      .string()
      .min(3, "Please enter a valid email address.")
      .max(120, "Email must be 120 characters or fewer.")
      .email("Please enter a valid email address."),
  );

export const nameSchema = z
  .string()
  .transform((val) => sanitizePlainText(val))
  .pipe(
    z
      .string()
      .min(2, "Full name must be at least 2 characters.")
      .max(80, "Full name must be 80 characters or fewer."),
  );

export const signUpPasswordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters, with a letter and a number.")
  .max(128, "Password must be 128 characters or fewer.")
  .refine((val) => /[A-Za-z]/.test(val), {
    message: "Password must include at least one letter.",
  })
  .refine((val) => /[0-9]/.test(val), {
    message: "Password must include at least one number.",
  });

export const signInPasswordSchema = z
  .string()
  .min(1, "Please enter your password.")
  .max(128, "Invalid email or password.");

export const acceptTermsFieldSchema = z.literal(true, {
  error:
    "Please accept the Terms, Privacy Policy and Risk Disclaimer to continue.",
});

export const signUpSchema = z.strictObject({
  name: nameSchema,
  email: emailSchema,
  password: signUpPasswordSchema,
  acceptTerms: acceptTermsFieldSchema,
});

export const signInSchema = z.strictObject({
  email: emailSchema,
  password: signInPasswordSchema,
  acceptTerms: acceptTermsFieldSchema,
});

export const otpVerifySchema = z.strictObject({
  email: emailSchema,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter the 6-digit verification code."),
});

export const otpResendSchema = z.strictObject({
  email: emailSchema,
});

export const acceptTermsSchema = z.strictObject({
  acceptTerms: acceptTermsFieldSchema,
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type OtpVerifyInput = z.infer<typeof otpVerifySchema>;
export type OtpResendInput = z.infer<typeof otpResendSchema>;
