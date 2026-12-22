import { BRAND_NAME } from "@/lib/brand";

export interface HelpGuide {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  body: string;
  tips: readonly string[];
  cta: { href: string; label: string };
}

export const HELP_GUIDES: readonly HelpGuide[] = [
  {
    id: "email-verification",
    index: "01",
    eyebrow: "Registration & OTP",
    title: "Email Verification Codes",
    body: `After signing up, check your inbox and spam folder for a 6-digit verification code from ${BRAND_NAME}. Codes expire after 10 minutes and you can request a fresh code after the 60-second cooldown timer resets.`,
    tips: [
      "Search your spam, junk, or promotions folder for the latest code if it does not arrive within a minute.",
      "Always enter the most recent code — requesting a new OTP automatically invalidates the previous one.",
    ],
    cta: { href: "/auth#signup", label: "Go to Sign In / Register" },
  },
  {
    id: "forgot-password",
    index: "02",
    eyebrow: "Account Recovery",
    title: "Forgot Your Password?",
    body: 'If you originally registered with Google, return to the Sign In screen and choose "Continue with Google" for immediate access. For email and password account recovery, contact our support desk from your registered email address.',
    tips: [
      "Include your registered email address and approximate sign-up date so the desk can verify ownership quickly.",
      "Never share your password or 6-digit OTP verification code with anyone — support will never ask for them.",
    ],
    cta: { href: "/auth", label: "Return to Sign In" },
  },
  {
    id: "account-access",
    index: "03",
    eyebrow: "Multi-Device Portal",
    title: "Google Sign-In & Session Access",
    body: `Your ${BRAND_NAME} portal account synchronizes lesson completions, comprehension checks, and webinar reservations across up to 6 devices with encrypted session cookies.`,
    tips: [
      "Keep using the same authentication method (email/password or Google) you selected during registration.",
      "If you hit a Terms update prompt, accept the latest version to resume full dashboard and course access.",
    ],
    cta: { href: "/dashboard", label: "Open Student Dashboard" },
  },
  {
    id: "classes-progress",
    index: "04",
    eyebrow: "Curriculum & Labs",
    title: "Course Progress & CRASH-101 Access",
    body: "New learners can unlock all 5 modules (15 structured lessons) of the Trading Industry & Prop-Firm Crash Course (CRASH-101) along with interactive risk calculators immediately after verifying their free account.",
    tips: [
      "Progress is saved to your cloud study record each time you complete a lesson or self-check.",
      "Live webinars and HD studio replays are organized in UTC inside the Classes hub.",
    ],
    cta: { href: "/classes", label: "Browse Classes & Labs" },
  },
  {
    id: "educational-scope",
    index: "05",
    eyebrow: "Compliance & Policy",
    title: "Educational Scope & Risk Disclaimer",
    body: `${BRAND_NAME} is strictly an educational trading institution and prop-firm incubation partner. We never issue buy/sell trade signals, run copy-trading rooms, custody client funds, or offer personalized financial advice.`,
    tips: [
      "All foundational and intermediate cohorts train on simulated demo accounts before any evaluation attempts.",
      "Review our Terms, Privacy Policy, and Risk Disclaimer for full governance details.",
    ],
    cta: { href: "/disclaimer", label: "Read Risk Disclaimer" },
  },
] as const;
