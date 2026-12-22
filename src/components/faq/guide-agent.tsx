"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { BRAND_EMAILS, BRAND_NAME } from "@/lib/brand";
import { ACADEMIC_PATHWAY } from "@/content/landing";
import {
  SUPPORT_TICKET_CATEGORIES,
  type SupportTicketCategory,
} from "@/content/support";
import {
  detectIntent,
  guessTicketCategory,
  isConfident,
  searchKb,
  KB,
  type KbEntry,
} from "@/lib/guide-agent-kb";
import { LaptopFrame } from "@/components/faq/laptop-frame";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type FlowId = "path" | "signup" | "track" | "ticket";

type ChipAction =
  | { type: "flow"; flow: FlowId }
  | { type: "ask"; text: string }
  | { type: "level"; value: "beginner" | "basics" | "active" }
  | { type: "goal"; value: "foundations" | "prop" | "sponsor" }
  | { type: "more"; id: string }
  | { type: "reset" };

interface Chip {
  label: string;
  action: ChipAction;
}

interface Step {
  title: string;
  body: string;
  href?: string;
  cta?: string;
}

interface BotMessage {
  id: number;
  role: "bot";
  text?: string;
  eyebrow?: string;
  bullets?: readonly string[];
  steps?: readonly Step[];
  links?: readonly { href: string; label: string }[];
  source?: string;
  chips?: readonly Chip[];
  ticket?: { question: string };
  isError?: boolean;
}

interface UserMessage {
  id: number;
  role: "user";
  text: string;
}

type Message = BotMessage | UserMessage;

interface GuildGuideAgentProps {
  isSignedIn: boolean;
  userName?: string | null;
  userEmail?: string | null;
}

/* -------------------------------------------------------------------------- */
/* Static flow content                                                        */
/* -------------------------------------------------------------------------- */

const SIDEBAR_ITEMS: readonly {
  flow: FlowId;
  label: string;
  userText: string;
}[] = [
  { flow: "path", label: "Find my path", userText: "Find my path" },
  { flow: "signup", label: "Sign up", userText: "How do I sign up?" },
  { flow: "track", label: "Track results", userText: "Track my results" },
  { flow: "ticket", label: "Get help", userText: "Get help" },
];

const START_CHIPS: readonly Chip[] = [
  { label: "Find my path", action: { type: "flow", flow: "path" } },
  { label: "How do I sign up?", action: { type: "flow", flow: "signup" } },
  { label: "Track my results", action: { type: "flow", flow: "track" } },
  { label: "Talk to support", action: { type: "flow", flow: "ticket" } },
];

const POPULAR_CHIPS: readonly Chip[] = [
  {
    label: "Is it free to start?",
    action: { type: "ask", text: "Can beginners start for free?" },
  },
  {
    label: "Code didn't arrive",
    action: { type: "ask", text: "My verification code did not arrive" },
  },
  {
    label: "Prop-firm prep",
    action: { type: "ask", text: "How do you train for prop-firm challenges?" },
  },
];

function signupSteps(isSignedIn: boolean): Step[] {
  const steps: Step[] = [
    {
      title: "Create your free account",
      body: "Register with your email and a password, or continue with Google. No payment is needed to open a portal account.",
      href: "/auth#signup",
      cta: "Open registration",
    },
    {
      title: "Verify your email",
      body: "Enter the 6-digit code we email you. It expires in 10 minutes and you can resend after a 60-second cooldown. Check spam if it is slow.",
    },
    {
      title: "Accept the Terms",
      body: "Accept the latest Terms of Use and Risk Disclaimer to unlock your dashboard and courses.",
    },
    {
      title: "Start the free CRASH-101 course",
      body: "Five modules and 15 lessons with risk calculators, so you can get a feel for the academy before committing to a cohort.",
      href: "/classes",
      cta: "Open Classes hub",
    },
    {
      title: "Enroll in a term",
      body: "When you are ready, pick Term 1 (MKT-101) or the track that fits your level from the Classes hub and reserve your webinars.",
      href: "/classes/tracks",
      cta: "Browse tracks",
    },
  ];
  return isSignedIn ? steps.slice(3) : steps;
}

function trackSteps(): Step[] {
  return [
    {
      title: "Study while signed in",
      body: "Each completed lesson and self-check is saved to your cloud study record automatically — synced across up to 6 devices.",
    },
    {
      title: "Open your dashboard",
      body: "See lesson completions, comprehension scores and your webinar reservations in one place.",
      href: "/dashboard",
      cta: "Open dashboard",
    },
    {
      title: "Check your term milestones",
      body: "Each term ends in an auditable milestone — from the MT5/cTrader terminal check in Term 1 to the 60-day verified ledger in PRO-401.",
      href: "/classes/tracks",
      cta: "See term milestones",
    },
    {
      title: "Aim for the 85% readiness line",
      body: "PRO-401 prop-firm readiness is benchmarked at 85%+ rulebook compliance, with simulated daily drawdown held at or under 1.5%.",
    },
  ];
}

function buildPath(
  level: "beginner" | "basics" | "active",
  goal: "foundations" | "prop",
): { intro: string; steps: Step[] } {
  const start = level === "beginner" ? 0 : level === "basics" ? 1 : 2;
  const end = goal === "prop" ? 3 : 1;
  const stages = ACADEMIC_PATHWAY.slice(start, Math.max(start, end) + 1);

  const steps: Step[] = [];
  if (level === "beginner") {
    steps.push({
      title: "Create a free account",
      body: "Register and verify your email — this unlocks the free CRASH-101 crash course and the risk calculators.",
      href: "/auth#signup",
      cta: "Sign up free",
    });
    steps.push({
      title: "Complete CRASH-101",
      body: "5 modules, 15 lessons, about 145 minutes. A low-pressure way to learn how markets and prop firms really work.",
      href: "/classes",
      cta: "Open CRASH-101",
    });
  }
  stages.forEach((s) => {
    steps.push({
      title: `${s.code} · ${s.title}`,
      body: `${s.weeks}. ${s.focus}. Milestone: ${s.masteryMetric}.`,
      href: "/classes/tracks",
      cta: "View track",
    });
  });
  if (goal === "prop") {
    steps.push({
      title: "Certify your 60-day ledger",
      body: "Sponsor-auditable results are what prop-firm partners look at when awarding evaluation scholarships.",
      href: "/events/sponsorships",
      cta: "See sponsorships",
    });
  }

  const label =
    level === "beginner"
      ? "a complete beginner"
      : level === "basics"
        ? "someone who knows the basics"
        : "an active trader";
  return {
    intro: `Here is a route for ${label} ${
      goal === "prop"
        ? "aiming to pass a prop-firm evaluation"
        : "building solid foundations"
    }:`,
    steps,
  };
}

/* -------------------------------------------------------------------------- */
/* Small presentational pieces                                                */
/* -------------------------------------------------------------------------- */

/**
 * Colour-highlights the important parts of a message: course codes and key
 * terms (emerald), figures and durations (sky), cautions and limits (amber).
 */
const HL_REGEX = new RegExp(
  [
    "([A-Z]{3,5}-\\d{3}|CRASH-101)",
    "(\\b\\d[\\d,.:]*\\+?%?(?:\\s?(?:min(?:ute)?s?|sec(?:ond)?s?|devices|weeks?|lessons|modules|countries|days?|seats))?)",
    "(\\b(?:never|expires?|cooldown|spam|risk|not financial advice|signals?)\\b)",
    "(\\b(?:free|prop[- ]firms?|sign(?:ing)? (?:up|in)|dashboard|support ticket|verification codes?|drawdown|OTP|Google|AI|Terms|ledger|scholarships?|sponsor\\w*|cohorts?|webinars?)\\b)",
  ].join("|"),
  "gi",
);

function Rich({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  let n = 0;
  for (const m of text.matchAll(HL_REGEX)) {
    const idx = m.index ?? 0;
    if (idx > last) parts.push(text.slice(last, idx));
    const cls = m[1]
      ? "guide-hl-key"
      : m[2]
        ? "guide-hl-num"
        : m[3]
          ? "guide-hl-warn"
          : "guide-hl-key";
    parts.push(
      <span key={n++} className={cls}>
        {m[0]}
      </span>,
    );
    last = idx + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

function TypingDots() {
  return (
    <div
      className="guide-msg guide-bubble-bot flex w-fit items-center gap-1.5 px-4 py-3"
      role="status"
      aria-label="Guide is typing"
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="guide-typing-dot h-2 w-2 rounded-full"
          style={{
            background: "var(--guide-accent)",
            animationDelay: `${i * 140}ms`,
          }}
        />
      ))}
    </div>
  );
}

function StepList({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="m-0 mt-3 list-none space-y-3 p-0">
      {steps.map((step, i) => (
        <li key={step.title} className="flex gap-2.5">
          <span
            className="font-editorial w-5 shrink-0 text-right text-[18px] leading-[1.2] tabular-nums"
            style={{ color: "var(--guide-hl-warn)" }}
          >
            {i + 1}
          </span>
          <div className="min-w-0">
            <p
              className="m-0 text-[13.5px] leading-snug font-semibold"
              style={{ color: "var(--guide-text)" }}
            >
              {step.title}
            </p>
            <p
              className="m-0 mt-0.5 text-[13px] leading-[1.55]"
              style={{ color: "var(--guide-muted)" }}
            >
              <Rich text={step.body} />
            </p>
            {step.href ? (
              <Link
                href={step.href}
                className="guide-link mt-1 inline-flex items-center gap-1 text-[13px] font-semibold"
              >
                {step.cta ?? "Open"}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* -------------------------------------------------------------------------- */
/* Ticket form (inline in the conversation)                                   */
/* -------------------------------------------------------------------------- */

function TicketForm({
  question,
  defaultName,
  defaultEmail,
}: {
  question: string;
  defaultName: string;
  defaultEmail: string;
}) {
  const uid = useId();
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [category, setCategory] = useState<SupportTicketCategory>(
    guessTicketCategory(question),
  );
  const [subject, setSubject] = useState(
    question ? question.slice(0, 90) : "",
  );
  const [message, setMessage] = useState(question);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ reference: string } | null>(null);

  const submitTicket = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          category,
          subject,
          message,
          ...(question ? { userQuestion: question } : {}),
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        reference?: string;
      } | null;
      if (!res.ok || !data?.ok || !data.reference) {
        setError(
          data?.message ||
            `Could not submit the ticket. Please email ${BRAND_EMAILS.support}.`,
        );
        return;
      }
      setDone({ reference: data.reference });
    } catch {
      setError(
        `Network issue — please try again or email ${BRAND_EMAILS.support}.`,
      );
    } finally {
      setBusy(false);
    }
  }, [name, email, category, subject, message, question]);

  const submit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      void submitTicket();
    },
    [submitTicket],
  );

  if (done) {
    const mailto = `mailto:${BRAND_EMAILS.support}?subject=${encodeURIComponent(
      `[${done.reference}] ${subject}`,
    )}&body=${encodeURIComponent(
      `Ticket reference: ${done.reference}\n\n${message}`,
    )}`;
    return (
      <div className="mt-3">
        <p
          className="m-0 text-[13px] font-bold tracking-[0.08em] uppercase"
          style={{ color: "var(--guide-accent)" }}
        >
          Ticket received
        </p>
        <p
          className="font-editorial m-0 mt-1 text-[24px] leading-none tracking-[0.02em]"
          style={{ color: "var(--guide-text)" }}
        >
          {done.reference}
        </p>
        <p
          className="m-0 mt-2 text-[13px] leading-[1.55]"
          style={{ color: "var(--guide-muted)" }}
        >
          Our support desk will reply to <strong>{email}</strong>. Quote this
          reference if you follow up, and never share your password or OTP code.
        </p>
        <a
          href={mailto}
          className="guide-link mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold"
        >
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          Also email {BRAND_EMAILS.support}
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  }

  const labelCls =
    "mb-1 block text-[13px] font-semibold leading-tight";
  const inputCls =
    "guide-input min-h-[44px] w-full rounded-[6px] px-3 text-[13.5px]";

  return (
    <form onSubmit={submit} className="mt-3 space-y-2.5">
      <div className="grid gap-2.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${uid}-n`}
            className={labelCls}
            style={{ color: "var(--guide-text)" }}
          >
            Name
          </label>
          <input
            id={`${uid}-n`}
            className={inputCls}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
            maxLength={80}
          />
        </div>
        <div>
          <label
            htmlFor={`${uid}-e`}
            className={labelCls}
            style={{ color: "var(--guide-text)" }}
          >
            Email
          </label>
          <input
            id={`${uid}-e`}
            type="email"
            className={inputCls}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
            maxLength={160}
          />
        </div>
      </div>
      <div>
        <label
          htmlFor={`${uid}-c`}
          className={labelCls}
          style={{ color: "var(--guide-text)" }}
        >
          Topic
        </label>
        <select
          id={`${uid}-c`}
          className={inputCls}
          value={category}
          onChange={(e) => setCategory(e.target.value as SupportTicketCategory)}
        >
          {SUPPORT_TICKET_CATEGORIES.map((c) => (
            <option
              key={c}
              value={c}
              style={{
                backgroundColor: "var(--guide-input-bg)",
                color: "var(--guide-text)",
              }}
            >
              {c}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label
          htmlFor={`${uid}-s`}
          className={labelCls}
          style={{ color: "var(--guide-text)" }}
        >
          Subject
        </label>
        <input
          id={`${uid}-s`}
          className={inputCls}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
          minLength={5}
          maxLength={120}
        />
      </div>
      <div>
        <label
          htmlFor={`${uid}-m`}
          className={labelCls}
          style={{ color: "var(--guide-text)" }}
        >
          What happened?
        </label>
        <textarea
          id={`${uid}-m`}
          className="guide-input min-h-[88px] w-full resize-y rounded-[6px] px-3 py-2 text-[13.5px]"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          minLength={15}
          maxLength={2000}
          placeholder="Include what you tried and any error you saw. Never include passwords or OTP codes."
        />
      </div>
      {error ? (
        <div
          className="flex flex-wrap items-center justify-between gap-2"
          role="alert"
        >
          <p
            className="m-0 text-[13px] font-medium"
            style={{ color: "var(--guide-hl-warn)" }}
          >
            {error}
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => void submitTicket()}
            className="guide-retry-btn min-h-[44px] cursor-pointer rounded-[6px] px-3.5 text-[13px] font-semibold"
          >
            Retry
          </button>
        </div>
      ) : null}
      <button
        type="submit"
        disabled={busy}
        className="guide-send-btn min-h-[44px] cursor-pointer rounded-[6px] px-4 text-[13.5px] font-semibold"
      >
        {busy ? "Sending…" : "Submit ticket"}
      </button>
    </form>
  );
}

/* -------------------------------------------------------------------------- */
/* Main component                                                             */
/* -------------------------------------------------------------------------- */

export function GuildGuideAgent({
  isSignedIn,
  userName,
  userEmail,
}: GuildGuideAgentProps) {
  const idRef = useRef(1);
  const nextId = () => idRef.current++;
  const scrollRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const lastQuestion = useRef("");
  const pathLevel = useRef<"beginner" | "basics" | "active" | null>(null);
  const lastScrolledBotIdRef = useRef<number>(0);
  const retryMapRef = useRef<Map<number, () => void>>(new Map());

  const welcome = useCallback(
    (): BotMessage => ({
      id: 0,
      role: "bot",
      text: `Hi${userName ? ` ${userName.split(" ")[0]}` : ""} — I'm your Guild Guide. Choose a topic on the left, ask a question about the academy, or I'll help you send a ticket to our support team.`,
      chips: POPULAR_CHIPS,
    }),
    [userName],
  );

  const [messages, setMessages] = useState<Message[]>(() => [welcome()]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [activeFlow, setActiveFlow] = useState<FlowId | null>(null);

  const clearPendingTimers = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setTyping(false);
  }, []);

  useEffect(() => {
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };
  }, []);

  // Scroll only inside the message list using scrollTop — never scrollIntoView.
  // New bot answers scroll to the START of the answer, not its bottom.
  useEffect(() => {
    const list = scrollRef.current;
    if (!list) return;

    const firstMsg = messages[0];
    if (messages.length === 1 && firstMsg && !typing) {
      list.scrollTop = 0;
      lastScrolledBotIdRef.current = firstMsg.id;
      return;
    }

    if (typing) {
      list.scrollTop = list.scrollHeight;
      return;
    }

    const lastMsg = messages[messages.length - 1];
    if (
      lastMsg &&
      lastMsg.role === "bot" &&
      lastMsg.id !== lastScrolledBotIdRef.current
    ) {
      const el = list.querySelector<HTMLElement>(`[data-msg-id="${lastMsg.id}"]`);
      if (el) {
        const targetTop =
          list.scrollTop +
          (el.getBoundingClientRect().top - list.getBoundingClientRect().top) -
          12;
        list.scrollTop = Math.max(0, targetTop);
      }
      lastScrolledBotIdRef.current = lastMsg.id;
    }
  }, [messages, typing]);

  const reply = useCallback((msg: Omit<BotMessage, "id" | "role">) => {
    setTyping(true);
    const t = window.setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { ...msg, id: idRef.current++, role: "bot" }]);
    }, 420);
    timers.current.push(t);
  }, []);

  const showError = useCallback((retryFn: () => void) => {
    const errId = nextId();
    retryMapRef.current.set(errId, retryFn);
    setTyping(false);
    setMessages((m) => [
      ...m,
      {
        id: errId,
        role: "bot",
        isError: true,
        text: "Something went wrong while preparing that answer. Please try again.",
      },
    ]);
  }, []);

  const offerTicket = useCallback(
    (question: string, lead?: string) => {
      const closest = searchKb(question, 2).filter((m) => m.score > 1.5);
      reply({
        eyebrow: "Support desk",
        text:
          lead ??
          "I don't have a confirmed answer for that one, and I'd rather not guess. Our support team can help — I'll set up a ticket for you.",
        chips: [
          { label: "Write a ticket", action: { type: "flow", flow: "ticket" } },
          ...(closest.length
            ? closest.map((c) => ({
                label:
                  c.entry.title.length > 34
                    ? `${c.entry.title.slice(0, 32)}…`
                    : c.entry.title,
                action: { type: "more" as const, id: c.entry.id },
              }))
            : []),
        ],
        links: [
          {
            href: `mailto:${BRAND_EMAILS.support}`,
            label: `Email ${BRAND_EMAILS.support}`,
          },
        ],
      });
      lastQuestion.current = question;
    },
    [reply],
  );

  const answerEntry = useCallback(
    (entry: KbEntry, extraRelated: KbEntry[] = []) => {
      reply({
        text: entry.answer,
        source: entry.title,
        links: entry.link ? [entry.link] : undefined,
        chips: [
          ...(entry.bullets.length
            ? [
                {
                  label: "Show details",
                  action: { type: "more" as const, id: entry.id },
                },
              ]
            : []),
          ...extraRelated.slice(0, 2).map((r) => ({
            label:
              r.title.length > 34 ? `${r.title.slice(0, 32)}…` : r.title,
            action: { type: "more" as const, id: r.id },
          })),
          {
            label: "Still stuck? Raise a ticket",
            action: { type: "flow", flow: "ticket" },
          },
        ],
      });
    },
    [reply],
  );

  const retryHandlersRef = useRef<{
    runFlow?: (flow: FlowId) => void;
    handleText?: (raw: string, alreadyShown?: boolean) => void;
    handleChip?: (chip: Chip) => void;
  }>({});

  const runFlow = useCallback(
    (flow: FlowId) => {
      try {
        setActiveFlow(flow);
        if (flow === "path") {
          pathLevel.current = null;
          reply({
            eyebrow: "Find my path",
            text: "Two quick questions. First — how would you describe your trading experience?",
            chips: [
              {
                label: "Complete beginner",
                action: { type: "level", value: "beginner" },
              },
              {
                label: "I know the basics",
                action: { type: "level", value: "basics" },
              },
              {
                label: "Active trader",
                action: { type: "level", value: "active" },
              },
            ],
          });
        } else if (flow === "signup") {
          reply({
            eyebrow: "Before you enroll",
            text: isSignedIn
              ? "You're already signed in — so you can skip registration. Here's how to move on to enrolling:"
              : "Sign up first — it's free, and it's required before you can enroll or reserve a webinar:",
            steps: signupSteps(isSignedIn),
            chips: [
              {
                label: "How do I track results?",
                action: { type: "flow", flow: "track" },
              },
              {
                label: "Find my path",
                action: { type: "flow", flow: "path" },
              },
            ],
          });
        } else if (flow === "track") {
          reply({
            eyebrow: "Track your results",
            text: isSignedIn
              ? "You're signed in, so your progress is already being recorded. Here's where to see it:"
              : "Results are tracked in your student portal, so sign in first. Here's how it works:",
            steps: trackSteps(),
            links: isSignedIn
              ? [{ href: "/dashboard", label: "Go to my dashboard" }]
              : [{ href: "/auth", label: "Sign in or register" }],
            chips: [
              { label: "Find my path", action: { type: "flow", flow: "path" } },
            ],
          });
        } else {
          reply({
            eyebrow: "Support ticket",
            text: lastQuestion.current
              ? "I've pre-filled this from your last question. Tickets help our desk spot common problems and fix them faster."
              : "Tell us what's wrong. Tickets help our desk spot common problems and fix them faster.",
            ticket: { question: lastQuestion.current },
          });
        }
      } catch {
        showError(() => retryHandlersRef.current.runFlow?.(flow));
      }
    },
    [reply, isSignedIn, showError],
  );

  const handleText = useCallback(
    (raw: string, alreadyShown = false) => {
      const text = raw.trim();
      if (!text) return;
      if (!alreadyShown) {
        setMessages((m) => [...m, { id: nextId(), role: "user", text }]);
      }
      try {
        const intent = detectIntent(text);
        if (intent === "greeting") {
          reply({
            text: "Hello! What would you like help with?",
            chips: START_CHIPS,
          });
        } else if (intent === "thanks") {
          reply({
            text: "Happy to help. Anything else about the academy?",
            chips: START_CHIPS,
          });
        } else if (intent === "ticket") {
          runFlow("ticket");
        } else if (intent === "signup") {
          runFlow("signup");
        } else if (intent === "track") {
          runFlow("track");
        } else if (intent === "path") {
          runFlow("path");
        } else {
          const matches = searchKb(text, 3);
          if (isConfident(matches[0])) {
            lastQuestion.current = text;
            answerEntry(
              matches[0].entry,
              matches
                .slice(1)
                .filter((m) => m.coverage >= 0.4)
                .map((m) => m.entry),
            );
          } else {
            offerTicket(text);
          }
        }
      } catch {
        showError(() => retryHandlersRef.current.handleText?.(text, true));
      }
    },
    [reply, runFlow, answerEntry, offerTicket, showError],
  );

  const resetChat = useCallback(() => {
    clearPendingTimers();
    lastQuestion.current = "";
    pathLevel.current = null;
    retryMapRef.current.clear();
    setActiveFlow(null);
    setExpanded({});
    setInput("");
    setMessages([welcome()]);
  }, [clearPendingTimers, welcome]);

  const handleSidebar = useCallback(
    (item: (typeof SIDEBAR_ITEMS)[number]) => {
      clearPendingTimers();
      setMessages((m) => [
        ...m,
        { id: nextId(), role: "user", text: item.userText },
      ]);
      setActiveFlow(item.flow);
      runFlow(item.flow);
    },
    [clearPendingTimers, runFlow],
  );

  const handleChip = useCallback(
    (chip: Chip) => {
      const a = chip.action;
      if (a.type === "reset") {
        resetChat();
        return;
      }
      if (a.type === "more") {
        const entry = KB.find((k) => k.id === a.id);
        if (!entry) return;
        setMessages((m) => [
          ...m,
          { id: nextId(), role: "user", text: chip.label },
        ]);
        try {
          if (expanded[a.id] || chip.label === "Show details") {
            setExpanded((x) => ({ ...x, [a.id]: true }));
            reply({
              eyebrow: "Details",
              bullets: entry.bullets.slice(0, 5),
              links: entry.link ? [entry.link] : undefined,
            });
          } else {
            answerEntry(entry);
          }
        } catch {
          showError(() => retryHandlersRef.current.handleChip?.(chip));
        }
        return;
      }
      setMessages((m) => [
        ...m,
        { id: nextId(), role: "user", text: chip.label },
      ]);
      try {
        if (a.type === "flow") runFlow(a.flow);
        else if (a.type === "ask") handleText(a.text, true);
        else if (a.type === "level") {
          pathLevel.current = a.value;
          reply({
            eyebrow: "Find my path",
            text: "Got it. And what's your main goal?",
            chips: [
              {
                label: "Build solid foundations",
                action: { type: "goal", value: "foundations" },
              },
              {
                label: "Pass a prop-firm evaluation",
                action: { type: "goal", value: "prop" },
              },
              {
                label: "Sponsor or partner as a firm",
                action: { type: "goal", value: "sponsor" },
              },
            ],
          });
        } else if (a.type === "goal") {
          if (a.value === "sponsor") {
            reply({
              eyebrow: "Partners & sponsors",
              text: "Prop firms, brokers and fintechs can co-brand incubation cohorts, summits and evaluation scholarships.",
              links: [
                {
                  href: "/events/sponsorships",
                  label: "Open the sponsorship prospectus",
                },
                {
                  href: `mailto:${BRAND_EMAILS.marketing}`,
                  label: `Email ${BRAND_EMAILS.marketing}`,
                },
              ],
              chips: [
                {
                  label: "Find a learner path",
                  action: { type: "flow", flow: "path" },
                },
              ],
            });
          } else {
            const { intro, steps } = buildPath(
              pathLevel.current ?? "beginner",
              a.value,
            );
            reply({
              eyebrow: "Your route",
              text: intro,
              steps,
              chips: [
                {
                  label: "How do I sign up?",
                  action: { type: "flow", flow: "signup" },
                },
                {
                  label: "How do I track results?",
                  action: { type: "flow", flow: "track" },
                },
              ],
            });
          }
        }
      } catch {
        showError(() => retryHandlersRef.current.handleChip?.(chip));
      }
    },
    [expanded, reply, runFlow, answerEntry, handleText, resetChat, showError],
  );

  useEffect(() => {
    retryHandlersRef.current = { runFlow, handleText, handleChip };
  }, [runFlow, handleText, handleChip]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = input;
    setInput("");
    handleText(text);
  };

  const lastBot = (() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i]?.role === "bot") return messages[i] as BotMessage;
    }
    return null;
  })();

  const activeChips =
    !typing && lastBot?.chips?.length ? lastBot.chips : null;

  return (
    <section
      id="guild-guide"
      aria-label={`${BRAND_NAME} Guild Guide assistant`}
      className="w-full scroll-mt-24"
    >
      <LaptopFrame>
        <div className="guide-shell">
          {/* Left sidebar (becomes horizontal chip row under 560px screen width) */}
          <aside className="guide-sidebar">
            <p className="guide-brand font-editorial m-0">
              Guild{" "}
              <em className="italic" style={{ color: "var(--guide-accent)" }}>
                Guide
              </em>
            </p>
            <nav aria-label="Guild Guide topics" className="guide-nav">
              {SIDEBAR_ITEMS.map((item) => {
                const isActive = activeFlow === item.flow;
                return (
                  <button
                    key={item.flow}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSidebar(item)}
                    className={
                      isActive
                        ? "guide-nav-btn guide-nav-btn-active"
                        : "guide-nav-btn"
                    }
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main chat column */}
          <div className="guide-main">
            {/* Header */}
            <header className="guide-header">
              <button
                type="button"
                onClick={resetChat}
                className="guide-restart-btn min-h-[44px] cursor-pointer px-2.5 text-[13px] font-semibold"
              >
                Restart
              </button>
            </header>

            {/* Message list (only scrollable region) */}
            <div
              ref={scrollRef}
              className="guide-scroll"
              role="log"
              aria-live="polite"
              aria-label="Conversation with Guild Guide"
            >
              {messages.map((m) =>
                m.role === "user" ? (
                  <div
                    key={m.id}
                    data-msg-id={m.id}
                    className="guide-msg flex justify-end"
                  >
                    <p className="guide-bubble-user m-0 max-w-[85%] px-3.5 py-2.5 text-[13.5px] leading-[1.5]">
                      {m.text}
                    </p>
                  </div>
                ) : (
                  <div
                    key={m.id}
                    data-msg-id={m.id}
                    className="guide-msg flex justify-start"
                  >
                    <div className="guide-bubble-bot max-w-[92%] px-3.5 py-3">
                      {m.text ? (
                        <p
                          className="m-0 text-[13.5px] leading-[1.55]"
                          style={{ color: "var(--guide-text)" }}
                        >
                          <Rich text={m.text} />
                        </p>
                      ) : null}
                      {m.bullets?.length ? (
                        <ul
                          className="m-0 mt-2 list-none space-y-1.5 p-0 pl-3"
                          style={{ borderLeft: "2px solid var(--guide-border)" }}
                        >
                          {m.bullets.map((b) => (
                            <li
                              key={b}
                              className="text-[13px] leading-[1.55]"
                              style={{ color: "var(--guide-muted)" }}
                            >
                              <Rich text={b} />
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {m.steps ? <StepList steps={m.steps} /> : null}
                      {m.ticket ? (
                        <TicketForm
                          question={m.ticket.question}
                          defaultName={userName ?? ""}
                          defaultEmail={userEmail ?? ""}
                        />
                      ) : null}
                      {m.links?.length ? (
                        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5">
                          {m.links.map((l) => {
                            const external = l.href.startsWith("mailto:");
                            const cls =
                              "guide-link inline-flex items-center gap-1 text-[13.5px] font-semibold";
                            return external ? (
                              <a key={l.href} href={l.href} className={cls}>
                                {l.label}
                                <ArrowUpRight
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </a>
                            ) : (
                              <Link key={l.href} href={l.href} className={cls}>
                                {l.label}
                                <ArrowRight
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </Link>
                            );
                          })}
                        </div>
                      ) : null}
                      {m.isError ? (
                        <button
                          type="button"
                          onClick={() => {
                            const retry = retryMapRef.current.get(m.id);
                            if (retry) retry();
                          }}
                          className="guide-retry-btn mt-2.5 min-h-[44px] cursor-pointer rounded-[6px] px-4 text-[13px] font-semibold"
                        >
                          Retry
                        </button>
                      ) : null}
                    </div>
                  </div>
                ),
              )}
              {typing ? <TypingDots /> : null}
            </div>

            {/* Suggestion chips */}
            {activeChips ? (
              <div className="guide-chips-bar" aria-label="Suggested questions">
                {activeChips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => handleChip(chip)}
                    className="guide-chip min-h-[36px] cursor-pointer rounded-full px-3.5 text-[13px] font-medium"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            ) : null}

            {/* Composer */}
            <form onSubmit={onSubmit} className="guide-composer">
              <label htmlFor="guide-agent-input" className="sr-only">
                Ask Guild Guide a question
              </label>
              <input
                id="guide-agent-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about courses, sign-up, results"
                className="guide-input min-h-[44px] min-w-0 flex-1 rounded-[8px] px-3.5 text-[13.5px]"
                maxLength={300}
                autoComplete="off"
              />
              <button
                type="submit"
                disabled={!input.trim() || typing}
                className="guide-send-btn min-h-[44px] shrink-0 cursor-pointer rounded-[8px] px-5 text-[13.5px] font-semibold"
              >
                Send
              </button>
            </form>

            {/* Disclaimer */}
            <p className="guide-disclaimer m-0 text-center text-[13px]">
              Educational guide only, not financial advice.
            </p>
          </div>
        </div>
      </LaptopFrame>
    </section>
  );
}
