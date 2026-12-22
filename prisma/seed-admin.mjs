import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

const ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL?.trim() || "info@thetradersgulid.com"
).toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD?.trim() || "";
const ADMIN_NAME = process.env.ADMIN_NAME?.trim() || "The Trader's Guild Admin";
const TERMS_VERSION = process.env.CURRENT_TERMS_VERSION?.trim() || "2026-01";

function assertStrongAdminPassword(password) {
  if (!password) {
    throw new Error(
      "ADMIN_PASSWORD environment variable is required to run seed:admin. Never use default passwords.",
    );
  }
  if (
    password.length < 16 ||
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    throw new Error(
      "ADMIN_PASSWORD must be at least 16 characters and include uppercase, lowercase, number, and symbol characters.",
    );
  }
}

const DEFAULT_TELEGRAM_COMMUNITIES = [
  {
    name: "The Trader's Guild Main Community",
    slug: "traders-guild-main-trading-community",
    handle: "@thetradersgulid_community",
    inviteUrl: "https://t.me/thetradersgulid_community",
    description:
      "Official trader lounge for market structure discussions, weekly study recaps, and peer accountability.",
    category: "General Community",
    memberLabel: "4,800+ Members",
    isPrimary: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    name: "Global Events & Hybrid Summits",
    slug: "global-events-hybrid-summits",
    handle: "@thetradersgulid_events",
    inviteUrl: "https://t.me/thetradersgulid_events",
    description:
      "Instant seat alerts, live UTC/EST broadcast links, and post-summit Q&A slides for international hybrid summits.",
    category: "Events & Meetups",
    memberLabel: "Events Desk",
    isPrimary: false,
    isActive: true,
    sortOrder: 2,
  },
  {
    name: "Crash Course & Chart Study Room",
    slug: "crash-course-study-room",
    handle: "@thetradersgulid_classes",
    inviteUrl: "https://t.me/thetradersgulid_classes",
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
    handle: "@thetradersgulid_propdesk",
    inviteUrl: "https://t.me/thetradersgulid_propdesk",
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
    title: "Global Market Structure & AI Risk Telemetry Clinic",
    slug: "global-market-structure-ai-risk-clinic",
    category: "Global Hybrid Summit",
    badge: "Next Flagship Workshop",
    schedule: "Saturday · 14:00 – 17:30 UTC (09:00 – 12:30 EST)",
    venue: "London / Dubai Hybrid Hub + Global UTC Stream",
    attendance: "300 Seats · Free Entry",
    summary:
      "Hands-on execution session mapping London–New York interbank liquidity sweeps, exact 1% position sizing math, and a 60-minute open Risk-Desk AMA.",
    imageUrl: "/images/events/session-workshop.jpg",
    telegramUrl: "https://t.me/thetradersgulid_events",
    registrationUrl: "/events",
    isFeatured: true,
    isPublished: true,
    sortOrder: 1,
  },
  {
    title: "Prop-Firm Drawdown & AI Journal Audit Live Q&A",
    slug: "prop-firm-drawdown-psychology-live-qa",
    category: "Online Live",
    badge: "Weekly Global Clinic",
    schedule: "Thursday · 17:00 – 18:30 UTC",
    venue: "Live Global Webinar Studio + Telegram Q&A",
    attendance: "Global Live Broadcast (38+ Countries)",
    summary:
      "Interactive breakdown of real student trade journals, daily drawdown guardrails, and composure after consecutive losing trades.",
    imageUrl: "/images/events/after-session-qa.jpg",
    telegramUrl: "https://t.me/thetradersgulid_propdesk",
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
    telegramUrl: "https://t.me/thetradersgulid_classes",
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
    telegramUrl: "https://t.me/thetradersgulid_propdesk",
    isFeatured: true,
    isPublished: true,
    sortOrder: 2,
  },
];

async function main() {
  assertStrongAdminPassword(ADMIN_PASSWORD);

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
        "Q1 2027 Global Prop-Firm Incubation Cohorts & Hybrid Risk Telemetry Workshops are now open — join our official Telegram channels for live seat alerts.",
      announcementLink: "/events",
      admissionsOpen: true,
      primaryTelegramUrl: "https://t.me/thetradersgulid_community",
      supportContact: "support@thetradersgulid.com",
    },
  });

  const existingContacts = await prisma.contactChannel.count();
  if (existingContacts === 0) {
    await prisma.contactChannel.createMany({
      data: [
        {
          kind: "EMAIL",
          platform: "Email",
          label: "Main Company Desk",
          value: "info@thetradersgulid.com",
          handle: "General & executive inquiries",
          isActive: true,
          sortOrder: 1,
        },
        {
          kind: "EMAIL",
          platform: "Email",
          label: "Student & Technical Support",
          value: "support@thetradersgulid.com",
          handle: "Replies within 24 hours",
          isActive: true,
          sortOrder: 2,
        },
        {
          kind: "EMAIL",
          platform: "Email",
          label: "Partnerships & Marketing",
          value: "marketing@thetradersgulid.com",
          handle: "Prop-firm sponsorships & media",
          isActive: true,
          sortOrder: 3,
        },
      ],
    });
    console.log("[seed-admin] Seeded default Zoho company email channels.");
  }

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
