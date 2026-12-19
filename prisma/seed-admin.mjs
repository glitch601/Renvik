import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

const ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL?.trim() || "admin@renviklabs.com"
).toLowerCase();
const ADMIN_PASSWORD =
  process.env.ADMIN_PASSWORD?.trim() || "RenvikAdmin#2026!";
const ADMIN_NAME = process.env.ADMIN_NAME?.trim() || "Renvik Labs Admin";
const TERMS_VERSION = process.env.CURRENT_TERMS_VERSION?.trim() || "2026-01";

const DEFAULT_TELEGRAM_COMMUNITIES = [
  {
    name: "Renvik Main Trading Community",
    slug: "renvik-main-trading-community",
    handle: "@renviklabs_community",
    inviteUrl: "https://t.me/renviklabs_community",
    description:
      "Official East Africa trader lounge for market structure discussions, weekly study recaps, and peer accountability.",
    category: "General Community",
    memberLabel: "4,800+ Members",
    isPrimary: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    name: "Nairobi Events & Live Workshops",
    slug: "nairobi-events-workshops",
    handle: "@renviklabs_events",
    inviteUrl: "https://t.me/renviklabs_events",
    description:
      "Instant seat alerts, venue check-in updates, and after-session Q&A slides for Nairobi, Mombasa, and Kisumu meetups.",
    category: "Events & Meetups",
    memberLabel: "Events Desk",
    isPrimary: false,
    isActive: true,
    sortOrder: 2,
  },
  {
    name: "Crash Course & Chart Study Room",
    slug: "crash-course-study-room",
    handle: "@renviklabs_classes",
    inviteUrl: "https://t.me/renviklabs_classes",
    description:
      "Companion study group for Crash Course learners reviewing EUR/USD, XAU/USD, and NAS100 backtesting drills.",
    category: "Courses & Study",
    memberLabel: "Study Cohort",
    isPrimary: false,
    isActive: true,
    sortOrder: 3,
  },
  {
    name: "Prop-Firm Risk & Readiness Desk",
    slug: "prop-firm-readiness-desk",
    handle: "@renviklabs_propdesk",
    inviteUrl: "https://t.me/renviklabs_propdesk",
    description:
      "Dedicated peer group focused on daily drawdown limits, position sizing math, and funded evaluation discipline.",
    category: "Prop-Firm Desk",
    memberLabel: "Evaluation Track",
    isPrimary: false,
    isActive: true,
    sortOrder: 4,
  },
];

const DEFAULT_EVENTS = [
  {
    title: "Nairobi Market Structure & Risk Clinic",
    slug: "nairobi-market-structure-risk-clinic",
    category: "Nairobi In-Person",
    badge: "Next Flagship Workshop",
    schedule: "Saturday · 10:00 AM – 2:30 PM EAT",
    venue: "Westlands Innovation Hub, Nairobi",
    attendance: "180 Seats · Free Entry",
    summary:
      "Hands-on laptop session mapping London–New York liquidity sweeps, exact 1% position sizing math, and a 60-minute open Q&A.",
    imageUrl: "/images/events/session-workshop.jpg",
    telegramUrl: "https://t.me/renviklabs_events",
    registrationUrl: "/events",
    isFeatured: true,
    isPublished: true,
    sortOrder: 1,
  },
  {
    title: "Prop-Firm Drawdown & Psychology Live Q&A",
    slug: "prop-firm-drawdown-psychology-live-qa",
    category: "Online Live",
    badge: "Weekly Online Clinic",
    schedule: "Thursday · 7:30 PM – 9:00 PM EAT",
    venue: "Live Webinar Studio + Telegram Q&A",
    attendance: "Nationwide Online",
    summary:
      "Interactive breakdown of real student trade journals, daily drawdown guardrails, and composure after consecutive losing trades.",
    imageUrl: "/images/events/after-session-qa.jpg",
    telegramUrl: "https://t.me/renviklabs_propdesk",
    registrationUrl: "/classes#webinars",
    isFeatured: true,
    isPublished: true,
    sortOrder: 2,
  },
];

const DEFAULT_COURSES = [
  {
    title: "XAU/USD & London Session Liquidity Mastery",
    slug: "xauusd-london-session-liquidity-mastery",
    code: "SPC-204",
    category: "Specialization",
    level: "Intermediate",
    duration: "3 Weeks",
    format: "Hybrid Lab + Telegram Review",
    summary:
      "Focused execution workshop covering Gold (XAU/USD) volatility windows, news-spike protection, and structured stop-loss placement.",
    outcomes:
      "Map pre-London liquidity sweeps cleanly\nCalculate Gold lot size for strict 0.5%–1% risk\nAudit 30 backtested XAU/USD setups in a structured journal",
    imageUrl: "/images/programs/price-action-lab.jpg",
    targetUrl: "/classes",
    telegramUrl: "https://t.me/renviklabs_classes",
    isFeatured: true,
    isPublished: true,
    sortOrder: 1,
  },
  {
    title: "30-Day Prop-Firm Risk Audit Bootcamp",
    slug: "30-day-prop-firm-risk-audit-bootcamp",
    code: "PRO-402",
    category: "Prop-Firm Prep",
    level: "Advanced",
    duration: "4 Weeks",
    format: "Guided Cohort + Weekly Audits",
    summary:
      "Simulated evaluation bootcamp training strict daily loss lockouts, consistency rules, and repeatable R-multiple trade journaling.",
    outcomes:
      "Complete a 30-day simulated evaluation with zero rule breaches\nMaintain an auditable R-multiple & drawdown journal\nWeekly instructor feedback inside the Prop-Firm Desk group",
    imageUrl: "/images/programs/prop-firm-evaluation-lab.jpg",
    targetUrl: "/programs",
    telegramUrl: "https://t.me/renviklabs_propdesk",
    isFeatured: true,
    isPublished: true,
    sortOrder: 2,
  },
];

async function main() {
  const passwordHash = await argon2.hash(ADMIN_PASSWORD, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  const admin = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {
      name: ADMIN_NAME,
      role: "ADMIN",
      passwordHash,
      emailVerified: new Date(),
      termsVersion: TERMS_VERSION,
      termsAcceptedAt: new Date(),
    },
    create: {
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      role: "ADMIN",
      passwordHash,
      emailVerified: new Date(),
      termsVersion: TERMS_VERSION,
      termsAcceptedAt: new Date(),
    },
    select: { id: true, email: true, role: true, name: true },
  });

  console.log(`[seed-admin] Admin account ready: ${admin.email} (${admin.role})`);

  await prisma.systemSetting.upsert({
    where: { key: "global" },
    update: {},
    create: {
      key: "global",
      dashboardHeadline: "Your Structured Trading Hub & Community Gateway",
      dashboardSubheadline:
        "Start here before picking your trading path — explore academy updates, join official Telegram communities, and launch into classes, events, or guided cohorts.",
      announcementEnabled: true,
      announcementText:
        "Nairobi Risk-Management Workshop & New Specialization Courses are now open — join our official Telegram channels for live seat alerts.",
      announcementLink: "/events",
      admissionsOpen: true,
      primaryTelegramUrl: "https://t.me/renviklabs_community",
      supportContact: "support@renviklabs.com",
    },
  });

  const existingCommunities = await prisma.telegramCommunity.count();
  if (existingCommunities === 0) {
    await prisma.telegramCommunity.createMany({
      data: DEFAULT_TELEGRAM_COMMUNITIES,
    });
    console.log(
      `[seed-admin] Seeded ${DEFAULT_TELEGRAM_COMMUNITIES.length} Telegram communities.`,
    );
  }

  const existingEvents = await prisma.managedEvent.count();
  if (existingEvents === 0) {
    await prisma.managedEvent.createMany({
      data: DEFAULT_EVENTS,
    });
    console.log(`[seed-admin] Seeded ${DEFAULT_EVENTS.length} managed events.`);
  }

  const existingCourses = await prisma.managedCourse.count();
  if (existingCourses === 0) {
    await prisma.managedCourse.createMany({
      data: DEFAULT_COURSES,
    });
    console.log(
      `[seed-admin] Seeded ${DEFAULT_COURSES.length} managed courses.`,
    );
  }
}

main()
  .catch((err) => {
    console.error("[seed-admin] Error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
