import type { PortfolioMediaSlide } from "@/components/portfolio/portfolio-media-carousel";
import type { RotatingTextSlide } from "@/components/portfolio/text-carousel-banner";
import type {
  AudienceMetric,
  PartnerTier,
} from "@/components/portfolio/prop-firm-partner-deck";

export type EventCategory =
  | "Nairobi In-Person"
  | "Prop-Firm & Desk Labs"
  | "Q&A & Networking"
  | "Online Live";

export interface EventPortfolioItem {
  id: string;
  category: EventCategory;
  badge: string;
  title: string;
  schedule: string;
  venue: string;
  attendance: string;
  imageUrl: string;
  imagePosition?: string;
  alt: string;
  symbols: readonly string[];
  keywords: readonly string[];
  summary: string;
  sessionHighlights: {
    inSession: string;
    afterQuestions: string;
    networking: string;
  };
  tradeExperienceEncouragement: string;
  propFirmActivation: string;
}

export const EVENTS_HERO_PHRASES: readonly string[] = [
  "EUR/USD • XAU/USD • NAS100 — Kenyan youths turning screen time into disciplined craft.",
  "Live Nairobi Sessions → Unfiltered After-Session Q&A → Real Trader Networking.",
  "Risk Management First: Building prop-firm-ready discipline across East Africa.",
  "A growing Kenyan trading community where patience, structure, and peers beat hype.",
];

export const EVENTS_MEDIA_SLIDES: readonly PortfolioMediaSlide[] = [
  {
    id: "ev-slide-session",
    phase: "01 • In-Session Workshop",
    title: "Kenyan Youths Breaking Down Live Market Structure Together",
    location: "Westlands Hub, Nairobi",
    attendance: "180+ Attendees • Full Room",
    imageUrl: "/images/events/session-workshop.jpg",
    imagePosition: "object-center",
    alt: "Young professionals seated around a workshop table with laptops open while an instructor diagrams market structure on the whiteboard",
    description:
      "Laptops open, charts synced to the London–New York overlap. Every attendee maps higher-timeframe bias, liquidity zones, and exact stop-loss placement before a single demo trade is ever considered.",
    encouragement:
      "The Trade Experience: Your first year in the markets does not have to be lonely or chaotic. Sitting in a room with peers who respect the stop-loss turns anxiety into calm, repeatable execution.",
    symbols: ["EUR/USD", "GBP/USD", "BOS / CHoCH", "1% RISK RULE"],
  },
  {
    id: "ev-slide-qa",
    phase: "02 • After-Session Q&A",
    title: "Hands Up, Zero Gatekeeping: Honest After-Session Questions",
    location: "Kilimani & CBD, Nairobi",
    attendance: "60+ Min Open-Floor Q&A",
    imageUrl: "/images/events/after-session-qa.jpg",
    imagePosition: "object-center",
    alt: "Workshop participants raising their hands around a conference table with laptops during an interactive Q&A discussion",
    description:
      "The real breakthroughs happen after the slides end. Traders raise their hands to dissect red days, daily drawdown limits, news-spike traps on XAU/USD, and how to stay composed after two consecutive losses.",
    encouragement:
      "The Trade Experience: Every consistent trader once asked the exact question you are afraid to ask today. Speak up, review the loss honestly, and watch confusion turn into clarity.",
    symbols: ["XAU/USD", "DRAWDOWN LIMITS", "PSYCHOLOGY", "TRADE JOURNAL"],
  },
  {
    id: "ev-slide-networking",
    phase: "03 • Networking & Mixers",
    title: "Coffee, Trade Journals & Real East African Trader Connections",
    location: "Nairobi Networking Lounge",
    attendance: "Peer Pods & Partner Booths",
    imageUrl: "/images/events/networking-mixer.jpg",
    imagePosition: "object-top",
    alt: "Young African professionals smiling and networking around a cafe table with notebooks and phones after a workshop",
    description:
      "When the projector powers down, accountability pods form. University students, junior analysts, and independent retail traders compare journals, share backtesting routines, and meet visiting prop-firm partners face to face.",
    encouragement:
      "The Trade Experience: Trading rewards discipline, and discipline multiplies when you surround yourself with Kenyan builders who measure progress in R-multiples rather than overnight screenshots.",
    symbols: ["ACCOUNTABILITY PODS", "PROP NETWORKING", "R-MULTIPLE", "USD/KES"],
  },
  {
    id: "ev-slide-community",
    phase: "04 • Growing Community",
    title: "From First Meetup Badge to Kenya's Fastest-Growing Desk Culture",
    location: "Nairobi • Mombasa • Kisumu",
    attendance: "4,800+ Community Members",
    imageUrl: "/images/events/growing-community.jpg",
    imagePosition: "object-top",
    alt: "Smiling young African conference attendees wearing event lanyards and badges posing together at a business summit",
    description:
      "Every quarter our community expands across universities and tech hubs in Nairobi, Mombasa, Kisumu, and Nakuru — united by education-only transparency, journal accountability, and long-term career ambition.",
    encouragement:
      "The Trade Experience: You do not need a massive account to think like an institutional risk manager. Start small, protect your mental capital, and grow step by step with a community that has your back.",
    symbols: ["NAS100", "US30", "COMMUNITY GROWTH", "FUNDED MINDSET"],
  },
  {
    id: "ev-slide-kenya-youth",
    phase: "05 • Hands-On Chart Lab",
    title: "Side-by-Side Laptop Drills During Nairobi Weekend Clinics",
    location: "Nairobi Innovation Floor",
    attendance: "Small-Group Chart Audits",
    imageUrl: "/images/events/kenyan-youth-laptops.jpg",
    imagePosition: "object-center",
    alt: "Two Kenyan youths working side-by-side over an open laptop during a hands-on Nairobi workshop session",
    description:
      "Pair-by-pair chart review where learners audit each other's entry triggers, verify lot-size math before clicking execute, and practice stepping away cleanly once daily risk limits are touched.",
    encouragement:
      "The Trade Experience: Mastery is built in quiet weekend backtesting sessions when markets are closed. Put in the chart hours today so Monday's volatility feels familiar, not frightening.",
    symbols: ["GBP/JPY", "BACKTESTING", "LOT SIZE MATH", "NY KILLZONE"],
  },
];

export const EVENTS_CAROUSEL_QUOTES: readonly RotatingTextSlide[] = [
  {
    badge: "SESSION DISCIPLINE",
    headline: "Protect the downside first — the upside takes care of itself.",
    subcopy:
      "Across every Nairobi workshop, we teach Kenyan youths that surviving 100 trades with strict 0.5%–1% risk beats chasing one lucky spike on XAU/USD or NAS100.",
    symbols: ["XAU/USD", "0.5% RISK", "CAPITAL PRESERVATION", "STOP-LOSS"],
  },
  {
    badge: "AFTER-SESSION Q&A",
    headline: "One honest chart review in Q&A can save six months of repeated mistakes.",
    subcopy:
      "Our extended post-session floor lets attendees project their own demo journals, ask tough execution questions, and leave with an actionable checklist for the week ahead.",
    symbols: ["EUR/USD", "JOURNAL AUDIT", "EMOTIONAL CONTROL", "Q&A CLINIC"],
  },
  {
    badge: "PROP-FIRM PARTNERSHIPS",
    headline: "Where global prop firms meet educated, rule-conscious East African traders.",
    subcopy:
      "Instead of cold banner clicks, partner brands get live stage presence, Q&A fireside interaction, booth activations, and direct dialogue with hundreds of disciplined Kenyan youth traders.",
    symbols: ["PROP EVALUATION", "BRAND ACTIVATION", "NAIROBI ROADSHOW", "HIGH-LTV TRADERS"],
  },
];

export const EVENT_FOUR_PILLARS = [
  {
    step: "01",
    label: "In-Session Focus",
    title: "Kenyan Youths Studying Price Action Live",
    imageUrl: "/images/events/nairobi-hall-session.jpg",
    imagePosition: "object-top",
    alt: "African conference attendees seated with laptops and phones recording an educational speaker on stage",
    keywords: ["EUR/USD", "Market Structure", "Liquidity Sweeps", "Live Whiteboard"],
    body: "Every session blends structured curriculum slides with live historical chart walk-throughs. Attendees follow along on laptops and notebooks — mapping trend shifts, supply-and-demand zones, and exact invalidation points.",
    encouragement:
      "Sitting shoulder-to-shoulder with focused Kenyan learners proves you are capable of reading institutional price flow without guesswork.",
  },
  {
    step: "02",
    label: "After-Session Q&A",
    title: "Open-Mic Questions & Real Trade Dissections",
    imageUrl: "/images/events/speaker-qa-mic.jpg",
    imagePosition: "object-top",
    alt: "African woman speaker holding a microphone reviewing notes during an interactive Q&A session",
    keywords: ["After-Questions", "Psychology", "News Volatility", "Prop Rules"],
    body: "We reserve 45–60 full minutes after every keynote strictly for audience questions. From handling NFP spikes to respecting a 5% daily drawdown rule, mentors and visiting prop-firm reps answer without fluff.",
    encouragement:
      "Never hide your losing trades in silence — bringing your toughest question to the mic is the fastest leap from beginner hesitation to disciplined confidence.",
  },
  {
    step: "03",
    label: "Post-Event Networking",
    title: "Accountability Mixers & Industry Handshakes",
    imageUrl: "/images/events/networking-mixer.jpg",
    imagePosition: "object-top",
    alt: "Four young African professionals conversing and networking around a cafe table with notebooks",
    keywords: ["Networking", "Trade Pods", "Mentor Access", "Brand Booths"],
    body: "Over Kenyan coffee and tea, attendees trade Notion/Excel journal templates, pair up into 4-person accountability pods for the London open, and engage directly with sponsor booths and community ambassadors.",
    encouragement:
      "A strong trading circle keeps you grounded on winning streaks and steady during drawdowns. One conversation here can reshape your entire trading routine.",
  },
  {
    step: "04",
    label: "Growing Community",
    title: "Scaling a Disciplined East African Trading Culture",
    imageUrl: "/images/events/growing-community.jpg",
    imagePosition: "object-top",
    alt: "Young African event attendees wearing business conference lanyards smiling together",
    keywords: ["4,800+ Members", "Nairobi & Regional", "Youth Empowered", "Zero Signals"],
    body: "What started as a 25-seat Westlands study group has grown into multi-city workshops across Nairobi, Mombasa, Kisumu, and nationwide livestreams — creating East Africa's most credible education-first trader hub.",
    encouragement:
      "Every badge in the room represents a young Kenyan choosing skill over shortcuts. Stay consistent, honor your plan, and let your growth inspire the next seat beside you.",
  },
] as const;

export const EVENTS_PORTFOLIO_ITEMS: readonly EventPortfolioItem[] = [
  {
    id: "nairobi-flagship-summit",
    category: "Nairobi In-Person",
    badge: "Flagship Quarterly Summit",
    title: "Nairobi Youth Forex & Indices Execution Summit",
    schedule: "Quarterly • Full-Day Saturday (09:00–17:00 EAT)",
    venue: "Westlands / Upper Hill Conference Hall, Nairobi",
    attendance: "220–300 In-Person + 650 Livestream",
    imageUrl: "/images/events/session-workshop.jpg",
    imagePosition: "object-center",
    alt: "Instructor presenting at a whiteboard to young professionals seated with laptops in a modern conference room",
    symbols: ["EUR/USD", "XAU/USD", "NAS100", "GBP/JPY"],
    keywords: ["Market Structure", "London–NY Overlap", "Risk-to-Reward 1:3", "Order Blocks"],
    summary:
      "Our signature Nairobi gathering bringing together university students, young professionals, and developing traders for a full day of price-action breakdown, live journaling drills, and open-floor mentorship.",
    sessionHighlights: {
      inSession:
        "3-hour multi-timeframe market structure lab covering weekly bias, liquidity sweeps, and clean entry invalidation.",
      afterQuestions:
        "60-minute open-mic Q&A dissecting real attendee demo screenshots, news-event traps, and overtrading recovery.",
      networking:
        "Curated 90-minute networking lounge with peer accountability tables, journal swap boards, and partner demo booths.",
    },
    tradeExperienceEncouragement:
      "You do not need to catch every candle to build a remarkable trading journey. Walk into this summit curious, leave with one crystal-clear setup and an ironclad risk rule — that single shift changes everything.",
    propFirmActivation:
      "Title Stage Branding • 20-Min Prop-Firm Keynote & Rules Fireside • Dedicated Brand Booth + Evaluation Voucher Raffle",
  },
  {
    id: "prop-firm-readiness-desk-lab",
    category: "Prop-Firm & Desk Labs",
    badge: "Partner-Ready Lab",
    title: "Prop-Firm Evaluation Rules & Drawdown Survival Clinic",
    schedule: "Monthly • Saturday Intensive (10:00–15:00 EAT)",
    venue: "Kilimani Innovation Hub, Nairobi + Zoom Hybrid",
    attendance: "120 In-Person + 400 Online",
    imageUrl: "/images/events/live-chart-desk.jpg",
    imagePosition: "object-center",
    alt: "Close-up of dark trading screens showing green and red candlestick charts and price levels",
    symbols: ["XAU/USD", "US30", "EUR/USD", "USD/JPY"],
    keywords: ["4% Daily Loss Limit", "8–10% Max Drawdown", "Consistency Rules", "0.5% Sizing"],
    summary:
      "A technical, math-driven clinic built specifically to prepare Kenyan traders for global proprietary firm challenges — replacing reckless over-leveraging with institutional drawdown math and consistency habits.",
    sessionHighlights: {
      inSession:
        "Live spreadsheet modeling of trailing vs. static drawdown, lot sizing under tight spreads, and scaling plans.",
      afterQuestions:
        "Direct Q&A comparing Phase 1 & Phase 2 pacing, news-trading restrictions, and avoiding revenge trades on red days.",
      networking:
        "Partner rep Q&A tables where traders meet prop-firm ambassadors and review verified demo track records.",
    },
    tradeExperienceEncouragement:
      "Passing an evaluation is rarely about predicting the future — it is about obeying your risk ceiling on a boring Tuesday. Master small, steady base hits and funded-grade composure becomes second nature.",
    propFirmActivation:
      "Co-Branded Evaluation Prep Curriculum • Live Prop-Firm Risk Manager AMA • Exclusive Partner Discount & Demo Challenge",
  },
  {
    id: "after-hours-qa-journal-clinic",
    category: "Q&A & Networking",
    badge: "High-Interaction Clinic",
    title: "After-Hours Open-Mic Q&A & Live Trade Journal Audit",
    schedule: "Bi-Weekly • Friday Evening (17:30–20:30 EAT)",
    venue: "Nairobi CBD Co-Working Lounge",
    attendance: "85–110 Seated Traders",
    imageUrl: "/images/events/after-session-qa.jpg",
    imagePosition: "object-center",
    alt: "Workshop participants raising hands to ask questions during an interactive session around a conference table",
    symbols: ["GBP/USD", "EUR/USD", "XAU/USD", "BTC/USD"],
    keywords: ["Post-Trade Review", "Psychology", "FOMO Control", "R-Multiple Tracking"],
    summary:
      "An unfiltered, judgment-free weekly review night where Kenyan traders project their wins and losses on the big screen, ask tough post-session questions, and sharpen emotional discipline before the new week.",
    sessionHighlights: {
      inSession:
        "Weekly macro calendar recap (CPI, FOMC, BoE, ECB) and how high-impact news reshaped major pairs.",
      afterQuestions:
        "Rapid-fire microphone Q&A tackling hesitation on valid entries, moving stop-losses early, and patience.",
      networking:
        "Structured 4-person peer audit circles pairing newer learners with disciplined senior community members.",
    },
    tradeExperienceEncouragement:
      "A losing trade that followed your rules is a victory in disguise. Celebrate your discipline, audit the data without ego, and trust that every honest review compounds your edge.",
    propFirmActivation:
      "Sponsored Refreshments & Journal Kits • Fireside Guest Mentor Slot • QR-Tracked Partner Trial Offers",
  },
  {
    id: "nairobi-traders-networking-mixer",
    category: "Q&A & Networking",
    badge: "Community & Brand Mixer",
    title: "East Africa Youth Traders & Fintech Networking Evening",
    schedule: "Bi-Monthly • Saturday Afternoon (14:00–18:30 EAT)",
    venue: "Westlands Rooftop & Lounge, Nairobi",
    attendance: "150+ Verified Traders & Guests",
    imageUrl: "/images/events/networking-mixer.jpg",
    imagePosition: "object-top",
    alt: "Four young African professionals smiling and networking around a table with notebooks and phones",
    symbols: ["USD/KES", "EUR/USD", "NAS100", "XAU/USD"],
    keywords: ["Trader Networking", "Accountability Pods", "Fintech & Brokers", "Community Mixer"],
    summary:
      "Built for meaningful relationships beyond the charts — connecting ambitious Kenyan youth traders, risk coaches, fintech builders, and visiting prop-firm marketing teams in an energetic, relaxed setting.",
    sessionHighlights: {
      inSession:
        "30-minute fireside conversation with disciplined Kenyan traders sharing real lessons from year one to year three.",
      afterQuestions:
        "Intimate tabletop Q&A circles covering career balance, university-plus-trading schedules, and burnout prevention.",
      networking:
        "Speed-networking rotations, community photo wall, sponsor activation corners, and WhatsApp/Discord pod matching.",
    },
    tradeExperienceEncouragement:
      "The charts will test your patience, so never build alone. One sincere peer who checks your risk plan before NY open is worth more than a hundred flashy indicators.",
    propFirmActivation:
      "VIP Lounge Co-Host Branding • Branded Lanyards & Photo Wall • Direct 1-on-1 Ambassador & Affiliate Onboarding",
  },
  {
    id: "campus-weekend-chart-bootcamp",
    category: "Nairobi In-Person",
    badge: "Youth & Campus Tour",
    title: "Kenya Campus & Young Professionals Weekend Chart Lab",
    schedule: "Monthly • Rotating Nairobi, Mombasa & Kisumu",
    venue: "University & Tech Hub Auditoriums",
    attendance: "160–240 Youth Attendees",
    imageUrl: "/images/events/kenyan-youth-laptops.jpg",
    imagePosition: "object-center",
    alt: "Two Kenyan youths collaborating over an open laptop during a hands-on weekend workshop",
    symbols: ["EUR/USD", "GBP/USD", "USD/JPY", "XAU/USD"],
    keywords: ["Beginner Friendly", "Demo Account Drill", "Candlestick Basics", "Anti-Scam Literacy"],
    summary:
      "Bringing credible, scam-free financial markets education directly to Kenyan campuses and young graduates — teaching real market mechanics, demo-account practice, and protecting youth from fake signal hype.",
    sessionHighlights: {
      inSession:
        "Hands-on laptop setup: reading candlestick anatomy, marking key highs/lows, and calculating pip values.",
      afterQuestions:
        "Beginner-safe Q&A breaking down broker spreads, leverage myths, M-Pesa/fintech safety, and realistic timelines.",
      networking:
        "Campus trading-club leader meetups and mentorship sign-ups connecting students into our online portal.",
    },
    tradeExperienceEncouragement:
      "Starting early with the right habits is your greatest superpower. Refuse shortcuts, treat trading like a real profession, and give yourself the grace to learn properly on demo first.",
    propFirmActivation:
      "Youth Education Sponsor Credit • Branded Study Workbooks • Free Demo Competition Powered by Partner Brand",
  },
  {
    id: "nationwide-london-ny-webinar",
    category: "Online Live",
    badge: "Nationwide Livestream",
    title: "Kenya Nationwide Live Market Prep & Prop-Firm AMA Webinar",
    schedule: "Every Sunday (20:00 EAT) • Interactive Zoom & Portal",
    venue: "Online Nationwide (All 47 Counties + Diaspora)",
    attendance: "450–900 Live Weekly Viewers",
    imageUrl: "/images/events/nairobi-hall-session.jpg",
    imagePosition: "object-top",
    alt: "Attendees seated with laptops and phones engaged with a live presenter at an African conference",
    symbols: ["EUR/USD", "GBP/USD", "XAU/USD", "NAS100", "US30"],
    keywords: ["Weekly Outlook", "Economic Calendar", "High-Probability Zones", "Live Chat Q&A"],
    summary:
      "Connecting learners from Eldoret, Nakuru, Nyeri, Kisumu, Mombasa, and the Kenyan diaspora every Sunday night to prepare calmly for the week's economic calendar and key higher-timeframe zones.",
    sessionHighlights: {
      inSession:
        "Clean top-down chart markup across major FX pairs, Gold, and US Indices — educational scenarios only, zero signals.",
      afterQuestions:
        "Dedicated 25-minute live Q&A answering chat questions on pair selection, spread widening, and session timing.",
      networking:
        "Breakout study channels inside our member portal where attendees share weekly markups for peer feedback.",
    },
    tradeExperienceEncouragement:
      "Sunday preparation removes Monday panic. When you already know your key levels and invalidation zones before the bell rings, you trade with calm purpose instead of chasing candles.",
    propFirmActivation:
      "Pre-Roll & Mid-Stream Sponsor Spotlight • Co-Hosted Prop-Firm Guest AMA • Weekly Newsletter & Portal Banner",
  },
];

export const EVENTS_PARTNER_METRICS: readonly AudienceMetric[] = [
  {
    value: "4,800+",
    label: "Active Kenyan & East African Traders",
    detail: "Verified portal learners & event alumni across Nairobi, Mombasa, Kisumu, Nakuru & Eldoret.",
  },
  {
    value: "78%",
    label: "Aged 19–34 Digital-Native Youth",
    detail: "High-intent retail FX, Gold & Index learners actively studying toward prop-firm evaluations.",
  },
  {
    value: "3.5+ hrs",
    label: "Average In-Person Dwell Time",
    detail: "Deep session engagement + 60-min Q&A + networking — far beyond passive 2-second social ads.",
  },
  {
    value: "100%",
    label: "Risk-First Evaluation Prep Focus",
    detail: "We train drawdown math, stop-loss discipline & rule compliance — driving higher partner LTV.",
  },
];

export const EVENTS_PARTNER_WHY = [
  {
    title: "Educated Traders, Not Reckless Clicks",
    body: "Prop firms lose trust when affiliates push hype. Our attendees learn daily drawdown rules, consistency scores, and 0.5%–1% position sizing before entering evaluations — giving your firm credible, long-term community advocates.",
  },
  {
    title: "Face-to-Face Brand Trust in Nairobi",
    body: "Kenya is one of Africa's fastest-growing retail trading markets, and trust is built in person. Put your regional reps on our stage, host an honest Q&A booth, and shake hands with hundreds of ambitious youth traders.",
  },
  {
    title: "Measurable Multi-Channel Adverts & Tracking",
    body: "Every event sponsorship combines physical stage & booth branding with tracked QR activations, portal microsite placements, Sunday webinar spotlights, and post-event recap reels across our verified member base.",
  },
] as const;

export const EVENTS_PARTNER_TIERS: readonly PartnerTier[] = [
  {
    id: "title-event-partner",
    name: "Title & Main Stage Sponsor",
    badge: "Flagship Nairobi Deal",
    idealFor: "Global prop firms launching or scaling brand leadership in Kenya & East Africa.",
    reachSummary: "300+ In-Person • 1,500+ Digital Reach",
    deliverables: [
      "Co-headline naming rights on Nairobi Flagship Summit stage, backdrops, lanyards & recap film",
      "25-minute live stage keynote or Fireside Q&A with your Regional Director or Risk Manager",
      "Prime double exhibition booth during the 90-minute networking lounge for direct trader sign-ups",
      "Dedicated tracked partner spotlight inside our Events page, email invites & Sunday prep webinars",
      "Co-branded evaluation voucher giveaway for top disciplined demo-journal winners",
    ],
    interactionFormat:
      "Live stage presentation + 60-minute Q&A panel + face-to-face booth onboarding with QR tracking.",
  },
  {
    id: "prop-lab-ama-partner",
    name: "Prop-Firm Challenge & AMA Partner",
    badge: "High-Conversion Activation",
    idealFor: "Prop firms seeking direct trader education on their specific evaluation rules & payouts.",
    reachSummary: "120+ Lab Seats • 900+ Webinar Viewers",
    deliverables: [
      "Sponsor a monthly Prop-Firm Evaluation Rules & Drawdown Clinic in Nairobi + Zoom Hybrid",
      "Host a 30-minute transparent 'Ask Our Risk Desk Anything' live Q&A session",
      "Run a 14-day educational demo trading discipline challenge powered by your firm's rulebook",
      "Branded risk-calculator & evaluation-checklist PDF distributed to every attendee",
      "Post-event lead-opt-in & UTM-tracked campaign summary report",
    ],
    interactionFormat:
      "Hands-on rules clinic + transparent AMA + 2-week community demo challenge.",
  },
  {
    id: "digital-community-advert",
    name: "Digital Advert & Community Spotlight",
    badge: "Always-On Visibility",
    idealFor: "Prop firms, brokers & trading-tool fintechs wanting steady monthly brand awareness.",
    reachSummary: "4,800+ Verified Portal & Email Reach",
    deliverables: [
      "Featured Partner placement on our Events & Programs portfolio pages with verified disclosure",
      "Weekly Sunday Nationwide Market Prep Webinar sponsor mention & visual slide",
      "2x monthly dedicated educational newsletter features to verified Kenyan trader accounts",
      "Exclusive community discount code distribution inside post-event resource packs",
    ],
    interactionFormat:
      "Weekly livestream sponsor shoutouts + portal resource placement + opt-in community offers.",
  },
];
