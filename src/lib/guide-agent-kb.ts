import { FAQ_ITEMS } from "@/content/faq";
import { HELP_GUIDES } from "@/content/help";
import {
  ACADEMIC_PATHWAY,
  ACADEMY_STATS,
  EVENT_SUMMARIES,
  HERITAGE_TIMELINE,
  PROGRAM_SUMMARIES,
  STAKEHOLDER_CARDS,
} from "@/content/landing";
import {
  ABOUT_METRICS,
  ABOUT_MILESTONES_GRID,
  OFFICIAL_PARTNER_AMBASSADORS,
} from "@/content/about";
import type { SupportTicketCategory } from "@/content/support";

/**
 * Knowledge base for the Guild Guide assistant. It is built ONLY from the
 * site's own published content (FAQ, Help, About and Landing), so every answer
 * is traceable to a page. Anything that cannot be matched is routed to a
 * support ticket instead of being guessed.
 */

export interface KbEntry {
  id: string;
  source: "FAQ" | "Help" | "About" | "Landing";
  title: string;
  answer: string;
  bullets: readonly string[];
  link?: { href: string; label: string };
  /** Extra search terms (not shown to the user). */
  keywords: string;
}

const STOPWORDS = new Set(
  "a an the and or but if of to in on at for from by with about as is are was were be been being do does did can could should would will may might i me my we our you your it its this that these those there here what which who whom how why when where into than then so not no yes please tell show give need want like get got have has had am any some more most also just very".split(
    " ",
  ),
);

export function stem(word: string): string {
  let w = word;
  if (w.length > 4) w = w.replace(/(ing|ed|es|s)$/, "");
  if (w.length > 3) w = w.replace(/e$/, "");
  return w;
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/['’]s\b/g, "")
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .map(stem);
}

const SYNONYMS: Record<string, string[]> = {
  otp: ["verification", "code", "email"],
  code: ["verification", "otp"],
  verify: ["verification", "code"],
  pwd: ["password"],
  passcode: ["password"],
  login: ["sign", "password", "google"],
  register: ["sign", "account", "free"],
  registration: ["sign", "account", "free"],
  enrol: ["sign", "account", "term"],
  enroll: ["sign", "account", "term"],
  join: ["sign", "account", "cohort"],
  signup: ["sign", "account", "free"],
  free: ["crash", "beginner"],
  asf: ["african", "school", "forex", "rebrand"],
  renamed: ["rebrand"],
  rename: ["rebrand"],
  name: ["rebrand"],
  sponsor: ["partner", "prop"],
  partner: ["sponsor", "prop"],
  firm: ["prop"],
  funded: ["prop", "evaluation"],
  challenge: ["evaluation", "prop"],
  signal: ["compliance", "advice", "copy"],
  signals: ["compliance", "advice", "copy"],
  advice: ["compliance", "signal"],
  ai: ["journal", "telemetry"],
  timezone: ["utc", "global"],
  country: ["global", "countries"],
  countries: ["global"],
  syllabus: ["curriculum", "term"],
  course: ["curriculum", "term", "class"],
  lesson: ["module", "crash"],
};

function clean(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function buildEntries(): KbEntry[] {
  const entries: KbEntry[] = [];

  FAQ_ITEMS.forEach((item, i) => {
    entries.push({
      id: `faq-${i}`,
      source: "FAQ",
      title: item.question,
      answer: item.answer,
      bullets: item.details ?? [],
      link: item.relatedLink,
      keywords: item.category,
    });
  });

  HELP_GUIDES.forEach((guide) => {
    entries.push({
      id: `help-${guide.id}`,
      source: "Help",
      title: guide.title,
      answer: guide.body,
      bullets: guide.tips,
      link: guide.cta,
      keywords: guide.eyebrow,
    });
  });

  ACADEMIC_PATHWAY.forEach((stage) => {
    entries.push({
      id: `term-${stage.code}`,
      source: "Landing",
      title: `${stage.code} · ${stage.title} (${stage.weeks})`,
      answer: stage.carouselQuote,
      bullets: [
        `Focus: ${stage.focus}`,
        `Key topics: ${stage.highlights.join(", ")}`,
        `Milestone: ${stage.masteryMetric}`,
      ],
      link: { href: "/classes", label: "Explore Classes & Tracks" },
      keywords: `term ${stage.step} curriculum syllabus course`,
    });
  });

  PROGRAM_SUMMARIES.forEach((p) => {
    entries.push({
      id: `program-${p.id}`,
      source: "Landing",
      title: `${p.code} · ${p.title}`,
      answer: `${p.tagline} Level: ${p.level}. Duration: ${p.duration}. Format: ${p.format}. Best for: ${p.audience}.`,
      bullets: p.outcomes,
      link: { href: "/classes#programs-portfolio", label: "View programs" },
      keywords: `${p.term} program certificate diploma duration format`,
    });
  });

  EVENT_SUMMARIES.forEach((e) => {
    entries.push({
      id: `event-${e.id}`,
      source: "Landing",
      title: `${e.title} (${e.day} ${e.month} ${e.year})`,
      answer: `${e.title} runs on ${e.weekday} ${e.day} ${e.month} ${e.year}, ${e.timeUtc}, ${e.location}. Format: ${e.format}. ${e.seatsTotal - e.seatsTaken} of ${e.seatsTotal} seats remain.`,
      bullets: [`Audience: ${e.audienceTag}`, `Category: ${e.category}`],
      link: { href: "/events/upcoming", label: "See upcoming events" },
      keywords: "upcoming event webinar summit workshop seats schedule date",
    });
  });

  STAKEHOLDER_CARDS.forEach((s) => {
    entries.push({
      id: `who-${s.id}`,
      source: "Landing",
      title: s.badge,
      answer: `${s.title}. ${s.headlineMetric} — ${s.metricLabel}.`,
      bullets: s.points,
      link:
        s.id === "global-traders"
          ? { href: "/auth#signup", label: "Create a free account" }
          : { href: "/events/sponsorships", label: "Sponsorship prospectus" },
      keywords: "who is it for audience partners brokers traders firms",
    });
  });

  HERITAGE_TIMELINE.forEach((m) => {
    entries.push({
      id: `heritage-${m.year}`,
      source: "About",
      title: `${m.year} · ${m.title}`,
      answer: m.detail,
      bullets: [m.metric],
      link: { href: "/about", label: "Read our story" },
      keywords: `history heritage timeline ${m.era}`,
    });
  });

  entries.push({
    id: "about-metrics",
    source: "About",
    title: "How many traders has The Trader's Guild mentored?",
    answer: `${ACADEMY_STATS.map((s) => `${s.value} ${s.label.toLowerCase()} (${s.detail})`).join("; ")}.`,
    bullets: ABOUT_METRICS.map((m) => `${m.value} — ${m.label}: ${m.detail}`),
    link: { href: "/about", label: "About The Trader's Guild" },
    keywords: "statistics numbers learners alumni satisfaction rating impact",
  });

  OFFICIAL_PARTNER_AMBASSADORS.forEach((p) => {
    entries.push({
      id: `partner-${p.id}`,
      source: "About",
      title: `${p.name} — ${p.roleTitle}`,
      answer: clean(p.summary),
      bullets: p.benefitsForMentees,
      link: { href: "/about", label: "Meet our partners" },
      keywords: "official partner ambassador broker prop firm",
    });
  });

  ABOUT_MILESTONES_GRID.forEach((m) => {
    entries.push({
      id: `milestone-${m.id}`,
      source: "About",
      title: m.title,
      answer: clean(m.description),
      bullets: [m.meta],
      link: { href: "/about", label: "About us" },
      keywords: m.category,
    });
  });

  return entries;
}

export const KB: readonly KbEntry[] = buildEntries();

interface IndexedEntry {
  entry: KbEntry;
  title: Set<string>;
  body: Set<string>;
}

const INDEX: IndexedEntry[] = KB.map((entry) => ({
  entry,
  title: new Set(tokenize(`${entry.title} ${entry.keywords}`)),
  body: new Set(
    tokenize(`${entry.answer} ${entry.bullets.join(" ")} ${entry.keywords}`),
  ),
}));

const VOCAB = new Map<string, number>();
for (const doc of INDEX) {
  const all = new Set([...doc.title, ...doc.body]);
  for (const t of all) VOCAB.set(t, (VOCAB.get(t) ?? 0) + 1);
}

function idf(token: string): number {
  const df = VOCAB.get(token) ?? 0;
  return Math.log(1 + INDEX.length / (1 + df));
}

export interface Match {
  entry: KbEntry;
  score: number;
  coverage: number;
}

export function searchKb(query: string, limit = 3): Match[] {
  const raw = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const base = tokenize(query);
  if (base.length === 0) return [];

  const expanded = new Map<string, number>();
  base.forEach((t) => expanded.set(t, 1));
  raw.forEach((r) => {
    (SYNONYMS[r] ?? []).forEach((s) => {
      const st = stem(s);
      if (!expanded.has(st)) expanded.set(st, 0.55);
    });
  });

  // Coverage is measured on the user's own words; unknown words (e.g. "refund")
  // are never in the vocabulary, so they correctly lower confidence.
  const totalWeight = base.reduce((sum, t) => sum + (idf(t) || 0.5), 0);

  const matches = INDEX.map((doc) => {
    let score = 0;
    for (const [t, weight] of expanded) {
      const w = idf(t) * weight;
      if (doc.title.has(t)) score += w * 3;
      else if (doc.body.has(t)) score += w;
    }
    let covered = 0;
    for (const t of base) {
      if (doc.title.has(t) || doc.body.has(t)) covered += idf(t) || 0.5;
    }
    return { entry: doc.entry, score, coverage: covered / totalWeight };
  })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score);

  return matches.slice(0, limit);
}

export function isConfident(match: Match | undefined): match is Match {
  return Boolean(match && match.coverage >= 0.55 && match.score >= 2.5);
}

export type Intent =
  | "greeting"
  | "thanks"
  | "ticket"
  | "signup"
  | "track"
  | "path"
  | "none";

export function detectIntent(input: string): Intent {
  const q = input.toLowerCase().trim();
  if (/^(hi|hello|hey|yo|good (morning|afternoon|evening))\b[\s!.?]*$/.test(q))
    return "greeting";
  if (/^(thanks|thank you|thx|cheers|great|awesome|ok(ay)?)\b[\s!.]*$/.test(q))
    return "thanks";
  if (
    /\b(ticket|human|real person|support (team|desk|agent)|contact (support|us|the team)|speak to|talk to|escalate|complaint|raise (an )?issue|report (a|an) (problem|issue|bug))\b/.test(
      q,
    )
  )
    return "ticket";
  const accountTrouble = /\b(otp|code|verif|password|forgot|locked|google)\b/.test(q);
  if (
    !accountTrouble &&
    /\b(sign ?up|register|registration|create (an |my )?account|enrol|enroll|enrolling|get started|how (do|can) i join)\b/.test(
      q,
    )
  )
    return "signup";
  if (
    /\b(track|tracking|my progress|results?|dashboard|scores?|my performance|study record|completed|see how i)\b/.test(
      q,
    )
  )
    return "track";
  if (
    /\b(path|pathway|roadmap|where (do|should) i start|which (course|class|term|program|track)|recommend|guide me|find my|what should i (take|study|learn))\b/.test(
      q,
    )
  )
    return "path";
  return "none";
}

export function guessTicketCategory(text: string): SupportTicketCategory {
  const q = text.toLowerCase();
  if (/\b(otp|verification|verify|6-digit|code)\b/.test(q))
    return "Verification code";
  if (/\b(password|login|log in|sign in|locked|google|account)\b/.test(q))
    return "Account access";
  if (/\b(sponsor|partner|prop firm|b2b|collaborat|advertis)\w*/.test(q))
    return "Partnerships & sponsorship";
  if (/\b(error|bug|broken|not loading|blank|crash(es|ed)?\b(?!-)|freez)/.test(q))
    return "Technical issue";
  if (/\b(lesson|module|progress|webinar|replay|certificate|score)\w*/.test(q))
    return "Courses & progress";
  if (/\b(enrol|enroll|cohort|term|intake|payment|fee|refund|price|cost)\w*/.test(q))
    return "Enrollment & cohorts";
  return "Other";
}
