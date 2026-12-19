export const CRASH_COURSE_SLUG = "trading-industry-crash-course-101";

export type CourseCategoryId =
  | "basics-of-trading"
  | "prop-firms"
  | "funded-accounts"
  | "trading-mechanics"
  | "trading-tools";

export interface LessonSection {
  heading: string;
  body: string;
  bullets?: readonly string[];
}

export interface FullCourseLesson {
  id: string;
  categoryId: CourseCategoryId;
  code: string;
  title: string;
  durationMinutes: number;
  level: "Beginner" | "Core" | "Applied";
  /** Brief read-only preview shown when the user is signed out */
  briefIntro: string;
  /** Learning objective badge */
  objective: string;
  /** Structured full educational content — delivered only to signed-in users */
  sections: readonly LessonSection[];
  /** Concrete worked example or formula callout */
  practicalExample: {
    label: string;
    title: string;
    content: string;
  };
  /** Concise key takeaways for record-keeping & review */
  keyTakeaways: readonly string[];
  /** Self-check prompt to reinforce comprehension */
  selfCheckQuestion: {
    prompt: string;
    answer: string;
  };
}

export interface PublicCourseLesson {
  id: string;
  categoryId: CourseCategoryId;
  code: string;
  title: string;
  durationMinutes: number;
  level: "Beginner" | "Core" | "Applied";
  briefIntro: string;
  objective: string;
}

export interface CourseCategoryMeta {
  id: CourseCategoryId;
  moduleNumber: string;
  code: string;
  title: string;
  shortTitle: string;
  badge: string;
  accentColor: string;
  briefSummary: string;
  milestoneTitle: string;
  estimatedMinutes: number;
}

export interface FullCourseCategory extends CourseCategoryMeta {
  lessons: readonly FullCourseLesson[];
}

export interface PublicCourseCategory extends CourseCategoryMeta {
  lessons: readonly PublicCourseLesson[];
}

export interface AcademyWebinar {
  id: string;
  badge: string;
  status: "live" | "replay";
  statusLabel: string;
  title: string;
  categoryTag: string;
  hostName: string;
  hostRole: string;
  dateLabel: string;
  timeEat: string;
  durationLabel: string;
  seatsTaken: number;
  seatsTotal: number;
  imageUrl: string;
  imageAlt: string;
  /** Shown to everyone in read-only mode */
  briefIntro: string;
  /** Revealed only to signed-in users */
  agendaPoints?: readonly string[];
  roomBriefing?: string;
}

export const CRASH_COURSE_META = {
  slug: CRASH_COURSE_SLUG,
  code: "CRASH-101",
  title: "Trading Industry Crash Course",
  subtitle:
    "A structured 5-module orientation built to familiarize new learners with trading basics, proprietary trading firms, funded accounts, market mechanics, and essential desk tools.",
  totalModules: 5,
  totalLessons: 15,
  totalMinutes: 145,
} as const;

export const FULL_COURSE_CATEGORIES: readonly FullCourseCategory[] = [
  {
    id: "basics-of-trading",
    moduleNumber: "01",
    code: "MOD-01",
    title: "Basics of Trading & Industry Overview",
    shortTitle: "Trading Basics",
    badge: "Foundation",
    accentColor: "#0EA5E9",
    briefSummary:
      "Understand how global financial markets operate, who participates, and the core vocabulary every trader needs before analyzing a chart.",
    milestoneTitle: "Market Literacy Unlocked",
    estimatedMinutes: 27,
    lessons: [
      {
        id: "bas-101",
        categoryId: "basics-of-trading",
        code: "BAS-101",
        title: "How the Trading Industry Works",
        durationMinutes: 9,
        level: "Beginner",
        briefIntro:
          "Explore the ecosystem connecting central banks, liquidity providers, regulated brokers, prop firms, and retail learners.",
        objective:
          "Map the key institutions in the trading industry and distinguish education from speculation.",
        sections: [
          {
            heading: "The Global Market Ecosystem",
            body: "Financial trading is the structured buying and selling of instruments such as foreign exchange (Forex), stock indices, commodities, and equities. Daily FX turnover exceeds trillions of dollars driven by central banks, commercial banks, multinational corporations, hedge funds, and independent traders.",
            bullets: [
              "Tier-1 Liquidity Providers (major banks) quote institutional buy and sell prices.",
              "Brokers aggregate liquidity and give individual traders access through trading platforms.",
              "Regulators such as the CMA (Kenya), FCA (UK), and ASIC (Australia) oversee broker compliance and client fund segregation.",
            ],
          },
          {
            heading: "Skill-Building Before Live Risk",
            body: "Successful learners treat trading as a technical profession—starting in simulated (demo) environments, logging every trade, and mastering risk rules before ever committing live personal capital.",
          },
        ],
        practicalExample: {
          label: "Industry Map",
          title: "How a Single EUR/USD Order Travels",
          content:
            "Learner places a demo buy order on MT5 -> Broker routing engine matches the price against its liquidity feed -> Spread (difference between Bid and Ask) is paid as the transaction cost -> Trade is logged in your journal for post-session review.",
        },
        keyTakeaways: [
          "Price moves because of order flow, macroeconomic policy, and institutional liquidity—not guesswork.",
          "Always verify broker regulation and start strictly on a demo account.",
          "Education focuses on repeatable process and risk protection, never guaranteed profits.",
        ],
        selfCheckQuestion: {
          prompt:
            "Why should a new trader verify broker regulation before opening any live account?",
          answer:
            "Regulated brokers are subject to oversight, capital adequacy rules, and client fund segregation standards that reduce counterparty risk.",
        },
      },
      {
        id: "bas-102",
        categoryId: "basics-of-trading",
        code: "BAS-102",
        title: "Currency Pairs, Pips, Lots & Leverage",
        durationMinutes: 10,
        level: "Beginner",
        briefIntro:
          "Decode the four foundational units of forex trading so you can measure price changes, transaction costs, and exposure accurately.",
        objective:
          "Calculate pip value, lot size exposure, and effective leverage without confusion.",
        sections: [
          {
            heading: "Base vs. Quote Currency",
            body: "Currencies trade in pairs such as EUR/USD or GBP/JPY. The first currency is the Base currency and the second is the Quote currency. If EUR/USD = 1.0850, one Euro costs 1.0850 US Dollars.",
            bullets: [
              "Pip (Percentage in Point): Typically the 4th decimal place (0.0001) on most pairs, or the 2nd decimal place (0.01) on JPY pairs.",
              "Lot Sizes: 1.00 Standard Lot = 100,000 units (~$10/pip on EUR/USD); 0.10 Mini Lot = 10,000 units (~$1/pip); 0.01 Micro Lot = 1,000 units (~$0.10/pip).",
              "Spread: The small gap between the Bid (sell) and Ask (buy) price.",
            ],
          },
          {
            heading: "Understanding Leverage Safely",
            body: "Leverage (e.g., 1:30 or 1:100) allows you to control a larger position with smaller margin. However, leverage magnifies losses identically to gains—professionals control exposure through strict stop-loss sizing rather than maxing out available leverage.",
          },
        ],
        practicalExample: {
          label: "Worked Calculation",
          title: "Measuring a 25-Pip Move on a Micro Lot",
          content:
            "On EUR/USD, trading 0.05 lots (5 micro lots) equals roughly $0.50 per pip. A 25-pip stop-loss puts exactly $12.50 at risk—regardless of whether your account leverage is 1:30 or 1:100.",
        },
        keyTakeaways: [
          "Lot size determines dollar value per pip; leverage only determines required margin.",
          "Micro lots (0.01) let beginners practice realistic sizing with controlled risk.",
          "Factor the spread into both entry and stop-loss placement.",
        ],
        selfCheckQuestion: {
          prompt:
            "On EUR/USD, approximately how much is 1 pip worth on a 0.10 mini lot?",
          answer:
            "Approximately $1.00 per pip (10,000 units × 0.0001 = $1.00).",
        },
      },
      {
        id: "bas-103",
        categoryId: "basics-of-trading",
        code: "BAS-103",
        title: "Market Sessions & East Africa Time (EAT)",
        durationMinutes: 8,
        level: "Beginner",
        briefIntro:
          "Learn when major liquidity hubs open in Nairobi time (EAT) and why session overlaps create cleaner price movement.",
        objective:
          "Align your study and practice schedule with high-liquidity trading windows in EAT.",
        sections: [
          {
            heading: "The 24-Hour FX Cycle in Kenya (EAT / UTC+3)",
            body: "Although Forex runs 24 hours a day Monday through Friday, liquidity is uneven. Traders focus on active institutional sessions rather than watching charts all day.",
            bullets: [
              "Asian (Tokyo) Session: ~03:00 – 12:00 EAT — Often range-bound with JPY and AUD activity.",
              "London Session: ~10:00 – 19:00 EAT (DST dependent) — Major European liquidity enters; strong EUR and GBP movement.",
              "New York Session: ~15:00 – 00:00 EAT — High-impact US macro releases and London/NY overlap (15:00 – 19:00 EAT).",
            ],
          },
          {
            heading: "Avoiding Low-Liquidity Rollover Hours",
            body: "Between 23:00 and 01:00 EAT (NY close / Sydney open), spreads widen sharply as banks settle daily positions. Disciplined traders avoid initiating entries during rollover.",
          },
        ],
        practicalExample: {
          label: "Nairobi Study Schedule",
          title: "Building a 90-Minute Focused Practice Window",
          content:
            "Instead of screen fatigue, schedule a consistent 10:00–11:30 EAT (London Open) or 15:30–17:00 EAT (London/NY Overlap) study block to observe real institutional volume.",
        },
        keyTakeaways: [
          "The London–New York overlap (mid-afternoon EAT) offers peak liquidity and tightest spreads.",
          "Consistency comes from trading one defined session window rather than all day.",
          "Wide rollover spreads can trigger stops unexpectedly if ignored.",
        ],
        selfCheckQuestion: {
          prompt:
            "Which daily window typically delivers the deepest FX liquidity and tightest spreads?",
          answer:
            "The London–New York session overlap (roughly 15:00 to 19:00 EAT, depending on daylight saving time).",
        },
      },
    ],
  },
  {
    id: "prop-firms",
    moduleNumber: "02",
    code: "MOD-02",
    title: "Proprietary Trading Firms (Prop Firms)",
    shortTitle: "Prop Firms",
    badge: "Industry Model",
    accentColor: "#2563EB",
    briefSummary:
      "Demystify proprietary trading firms: how modern evaluation models work, rulebooks, profit splits, and how to conduct due diligence.",
    milestoneTitle: "Prop-Firm Literacy Earned",
    estimatedMinutes: 30,
    lessons: [
      {
        id: "prp-201",
        categoryId: "prop-firms",
        code: "PRP-201",
        title: "What Is a Prop Firm & How Does It Work?",
        durationMinutes: 10,
        level: "Core",
        briefIntro:
          "Understand the difference between traditional institutional prop desks and modern online evaluation prop firms.",
        objective:
          "Explain the prop-firm business model, incentives, and why risk compliance is the core filter.",
        sections: [
          {
            heading: "Traditional Desks vs. Online Evaluation Firms",
            body: "A Proprietary Trading Firm allocates firm capital (or simulated capital backed by risk copying/payout pools) to traders who prove they can follow strict risk rules, sharing generated profits on a split such as 80/20.",
            bullets: [
              "Traditional Institutional Prop Desks: Hire full-time traders on-site with salaries or desks, trading direct exchange capital.",
              "Retail Online Prop Firms: Offer remote evaluation challenges where candidates pay a one-time assessment fee to demonstrate discipline under defined drawdown rules.",
              "Core Purpose of Rules: Prop firms care far more about preventing catastrophic loss than catching one lucky trade.",
            ],
          },
          {
            heading: "Why Traders Study Prop Models",
            body: "For disciplined learners with limited personal capital, prop firm evaluations cap personal downside to the challenge fee while enforcing institutional risk limits—provided you treat the evaluation seriously and never gamble.",
          },
        ],
        practicalExample: {
          label: "Model Comparison",
          title: "Personal Account vs. Evaluation Structure",
          content:
            "On a personal $500 account, risking 1% is $5/trade. In a $50,000 simulated evaluation, risking 0.5% is $250/trade—meaning small, steady 1–2% monthly gains require far less pressure than attempting reckless triple-digit returns on tiny capital.",
        },
        keyTakeaways: [
          "Prop firms filter primarily for drawdown control and rule adherence.",
          "Most online prop evaluations run in simulated environments governed by strict contracts.",
          "Never purchase a challenge before proving 60+ days of consistent demo journaling.",
        ],
        selfCheckQuestion: {
          prompt:
            "What is the #1 trait proprietary trading firms screen for during evaluations?",
          answer:
            "Consistent risk management and strict respect for daily and overall drawdown limits.",
        },
      },
      {
        id: "prp-202",
        categoryId: "prop-firms",
        code: "PRP-202",
        title: "Evaluation Formats: 1-Step, 2-Step & Rulebooks",
        durationMinutes: 11,
        level: "Core",
        briefIntro:
          "Break down profit targets, minimum trading days, consistency rules, news restrictions, and hidden fine print in challenge rules.",
        objective:
          "Compare evaluation models and read any prop-firm rulebook like a risk officer.",
        sections: [
          {
            heading: "Common Challenge Structures",
            body: "Before entering any evaluation, learners must read every line of the firm's FAQ and terms.",
            bullets: [
              "2-Step Evaluation: Phase 1 typically requires ~8%–10% profit target; Phase 2 confirms consistency at ~4%–5% with looser static drawdown limits.",
              "1-Step Evaluation: Single target (often ~10%), usually paired with tighter trailing drawdown limits.",
              "Minimum Trading Days & Consistency Rules: Many firms require 3–5 active days and cap how much of your total profit can come from a single day (e.g., max 30%–40% consistency score).",
            ],
          },
          {
            heading: "Operational Restrictions to Check",
            body: "Check policies on holding trades over weekends, trading 2–5 minutes around high-impact news (CPI/NFP), copy-trading restrictions, and maximum lot size caps.",
          },
        ],
        practicalExample: {
          label: "Rulebook Audit",
          title: "Why a 2-Step Static Model Often Suits New Candidates",
          content:
            "A 2-Step account with a 10% static overall drawdown and 5% daily loss limit gives more mathematical breathing room than a 1-Step account with a 6% intraday trailing drawdown.",
        },
        keyTakeaways: [
          "Always compare drawdown type (static vs. trailing) before looking at the profit target.",
          "Consistency rules penalize all-in gambling even if you hit the profit target.",
          "Violation of a single hard breach rule terminates the evaluation immediately.",
        ],
        selfCheckQuestion: {
          prompt:
            "Why can a consistency rule prevent payout even if a trader reached the profit target?",
          answer:
            "If the majority of profits came from one oversized trade rather than steady execution across sessions, it breaches the consistency cap.",
        },
      },
      {
        id: "prp-203",
        categoryId: "prop-firms",
        code: "PRP-203",
        title: "Due Diligence & Spotting Prop-Firm Red Flags",
        durationMinutes: 9,
        level: "Applied",
        briefIntro:
          "Protect yourself by learning how to verify firm longevity, execution spreads, payout transparency, and compliance posture.",
        objective:
          "Apply a 5-point due-diligence checklist before engaging with any proprietary firm.",
        sections: [
          {
            heading: "The 5-Point Credibility Checklist",
            body: "Not all prop firms are built to last. Evaluating a firm's operational stability is part of professional risk management.",
            bullets: [
              "Operating Track Record: Look for multi-year payout continuity rather than brand-new promotional hype.",
              "Transparent Terms: Clear, unchanging rulebooks without retroactive denial clauses.",
              "Execution Quality: Reasonable spreads, commissions, and reliable platform infrastructure (MT5, cTrader, Match-Trader).",
              "Independent Reviews: Cross-check verified payout proofs and how the firm handles customer disputes.",
              "Zero Guaranteed-Pass Scams: Avoid anyone selling 'guaranteed challenge passing services'—these violate firm rules and risk permanent bans.",
            ],
          },
        ],
        practicalExample: {
          label: "Red Flag Filter",
          title: "Evaluating Promotional Discounts",
          content:
            "Deep 80% flash-sale discounts paired with unrealistic 'instant 95% profit split' promises often signal cash-flow stress. Prioritize firms with conservative, sustainable risk terms.",
        },
        keyTakeaways: [
          "Avoid third-party 'account passing' or signal-copying services—they breach prop firm agreements.",
          "Check real spreads and commission rates, not just marketing headlines.",
          "Treat evaluation fees as budgeted education expenses only after demo readiness.",
        ],
        selfCheckQuestion: {
          prompt:
            "Why do legitimate prop firms ban third-party 'challenge passing' services?",
          answer:
            "They violate identity/KYC and independent trading agreements, leading to account termination and forfeited payouts.",
        },
      },
    ],
  },
  {
    id: "funded-accounts",
    moduleNumber: "03",
    code: "MOD-03",
    title: "Funded Accounts & Capital Governance",
    shortTitle: "Funded Accounts",
    badge: "Risk & Payouts",
    accentColor: "#38BDF8",
    briefSummary:
      "Learn how funded accounts work after passing an evaluation, including static vs. trailing drawdown math, payout cycles, and scaling milestones.",
    milestoneTitle: "Funded Governance Mastered",
    estimatedMinutes: 30,
    lessons: [
      {
        id: "fnd-301",
        categoryId: "funded-accounts",
        code: "FND-301",
        title: "How a Funded Account Operates",
        durationMinutes: 9,
        level: "Core",
        briefIntro:
          "See what changes once you transition from evaluation candidate to funded trader, including KYC, contracts, and payout schedules.",
        objective:
          "Understand funded trader onboarding, profit split mechanics, and payout cycles.",
        sections: [
          {
            heading: "From Evaluation to Funded Status",
            body: "After satisfying evaluation objectives without breaking risk rules, a trader completes identity verification (KYC) and signs an independent contractor or trader agreement to receive funded account credentials.",
            bullets: [
              "Profit Splits: Commonly range from 75% to 90% to the trader depending on firm tier and scaling.",
              "Payout Windows: Usually bi-weekly (every 14 days) or monthly once minimum active trading days are met.",
              "Fee Refunds: Many firms refund the initial evaluation fee alongside the first successful payout.",
            ],
          },
          {
            heading: "The Funded Mindset Shift",
            body: "During evaluation there is a profit target; on a funded account, there is NO deadline. The single highest-leverage habit on a funded account is cutting risk per trade in half during the first two weeks to build a protective profit buffer.",
          },
        ],
        practicalExample: {
          label: "Buffer Strategy",
          title: "Protecting a Newly Funded $50,000 Account",
          content:
            "Risking 0.25% ($125) per setup until you build a +2% ($1,000) cushion means you can withstand 8 consecutive losses without even touching your starting balance.",
        },
        keyTakeaways: [
          "A funded account has no monthly profit quota—survival comes before speed.",
          "Complete KYC accurately using matching legal identification documents.",
          "Withdrawing profits reduces your equity cushion unless you size down accordingly.",
        ],
        selfCheckQuestion: {
          prompt:
            "Why should a newly funded trader often reduce risk per trade in the first two weeks?",
          answer:
            "To build an equity cushion above starting balance and prevent early drawdown breaches during the psychological transition.",
        },
      },
      {
        id: "fnd-302",
        categoryId: "funded-accounts",
        code: "FND-302",
        title: "Drawdown Math: Daily, Static & Trailing Limits",
        durationMinutes: 12,
        level: "Applied",
        briefIntro:
          "Master the exact mathematics of daily loss limits, balance-based vs. equity-based drawdown, and why small risk sizing prevents breaches.",
        objective:
          "Calculate exact hard-breach thresholds on any funded account before placing a trade.",
        sections: [
          {
            heading: "The Three Drawdown Definitions",
            body: "Misunderstanding how equity drawdown is calculated is the #1 reason skilled analysts accidentally breach funded accounts.",
            bullets: [
              "Daily Loss Limit (e.g., 5%): Measured from the day's starting balance or higher of balance/equity at server rollover (typically 00:00 server time).",
              "Static Overall Drawdown (e.g., 10%): Fixed floor below initial balance (e.g., $90,000 on a $100,000 account) that never moves up as you profit.",
              "Trailing Drawdown: Moves upward with your highest closed balance or highest open equity high-water mark, sometimes locking at initial balance once reached.",
            ],
          },
          {
            heading: "The Real Effective Account Size",
            body: "If a $100,000 funded account has a 10% maximum drawdown, your TRUE risk capital is $10,000—not $100,000. Risking $500 per trade is 0.5% of notional balance, which equals 5% of your actual $10,000 drawdown buffer (20 consecutive losses to breach).",
          },
        ],
        practicalExample: {
          label: "Drawdown Math",
          title: "Equity-Based Daily Loss Trap on a $100,000 Account",
          content:
            "Start of day balance: $100,000. Daily limit (5%): $95,000. You close +$2,000 in London (balance = $102,000), then open a New York trade with floating loss of -$7,100 -> Equity hits $94,900 -> Account breached immediately because floating equity crossed $95,000!",
        },
        keyTakeaways: [
          "Always view your max drawdown (e.g., 10%) as your true 100% risk budget.",
          "Set a personal daily loss stop (e.g., 1.5%–2%) well inside the firm's 5% hard limit.",
          "Include open floating P&L and swap/commission costs when monitoring daily drawdown.",
        ],
        selfCheckQuestion: {
          prompt:
            "On a $100,000 account with a 10% max drawdown, if you risk $500 per trade, how many consecutive losses would exhaust the drawdown limit?",
          answer:
            "20 consecutive full losses ($10,000 drawdown ÷ $500 risk per trade = 20 trades).",
        },
      },
      {
        id: "fnd-303",
        categoryId: "funded-accounts",
        code: "FND-303",
        title: "Scaling Plans, Payout Discipline & Longevity",
        durationMinutes: 9,
        level: "Applied",
        briefIntro:
          "Discover how consistent funded traders qualify for capital scaling plans while avoiding post-payout overconfidence.",
        objective:
          "Design a sustainable payout and scaling roadmap grounded in multi-month consistency.",
        sections: [
          {
            heading: "How Capital Scaling Works",
            body: "Many prop firms increase your funded allocation by 25% every 3 to 4 months if you achieve a cumulative profit benchmark (such as 10% over 3 months) while completing regular payouts and maintaining zero rule violations.",
            bullets: [
              "Keep a Safety Buffer: Leaving a small portion of profits in the account after payout widens your buffer against static limits.",
              "Post-Payout Risk Reset: Avoid increasing lot sizes impulsively after your first payout.",
              "Record Keeping: Archive monthly statements and journal metrics for personal tax compliance and performance audits.",
            ],
          },
        ],
        practicalExample: {
          label: "Longevity Framework",
          title: "Quarterly Scaling Routine",
          content:
            "Target process goals instead of dollar targets: 0 rule breaches, <= 0.5% risk per trade, max 2 trades/day, and 100% weekend journal review for 12 consecutive weeks.",
        },
        keyTakeaways: [
          "Longevity beats intensity: staying funded for 12 months compounds far better than chasing rapid payouts.",
          "Treat funded payouts as business income—maintain clean records and personal savings.",
          "Review your worst losing weeks as thoroughly as your best winning weeks.",
        ],
        selfCheckQuestion: {
          prompt:
            "What happens to your drawdown cushion if you withdraw 100% of your profits on a static-drawdown account?",
          answer:
            "Your account returns to the starting balance, resetting your drawdown cushion back to the original starting limit.",
        },
      },
    ],
  },
  {
    id: "trading-mechanics",
    moduleNumber: "04",
    code: "MOD-04",
    title: "Trading Mechanics & Execution Craft",
    shortTitle: "Mechanics",
    badge: "Execution Lab",
    accentColor: "#FBBF24",
    briefSummary:
      "Learn how orders execute, how to read candlestick market structure, and how risk-to-reward expectancy math governs trade outcomes.",
    milestoneTitle: "Execution Mechanics Solidified",
    estimatedMinutes: 31,
    lessons: [
      {
        id: "mch-401",
        categoryId: "trading-mechanics",
        code: "MCH-401",
        title: "Order Types, Spreads & Slippage Mechanics",
        durationMinutes: 10,
        level: "Core",
        briefIntro:
          "Master Market, Limit, and Stop orders, plus how Stop-Loss and Take-Profit instructions behave during volatile markets.",
        objective:
          "Choose the right order type for every execution scenario and account for bid/ask mechanics.",
        sections: [
          {
            heading: "Core Order Types",
            body: "Knowing how orders fill prevents costly execution errors on both demo and live desks.",
            bullets: [
              "Market Order: Executes immediately at the best available current price (Ask for Buy, Bid for Sell).",
              "Limit Order (Buy Limit / Sell Limit): Waits for price to reach a BETTER price before filling (e.g., Buy Limit below current price).",
              "Stop Order (Buy Stop / Sell Stop): Triggers when price breaks THROUGH a level in the direction of momentum.",
              "Stop-Loss (SL) & Take-Profit (TP): Automated exit instructions that pre-define risk and reward before entry.",
            ],
          },
          {
            heading: "Bid/Ask & Slippage Awareness",
            body: "Buy orders open at the Ask and close at the Bid; Sell orders open at the Bid and close at the Ask. During major news releases, liquidity thins and market/stop orders can experience slippage—filling slightly worse than the requested price.",
          },
        ],
        practicalExample: {
          label: "Execution Rule",
          title: "Adding Spread Buffer to a Short Stop-Loss",
          content:
            "Charts normally display the Bid price by default. On a Sell trade, your Stop-Loss is triggered by the Ask price (Bid + Spread). Always add a spread buffer above structure when placing short stops.",
        },
        keyTakeaways: [
          "Never enter any position without a pre-calculated Stop-Loss attached.",
          "Limit orders control fill price; Market orders prioritize immediate fill.",
          "Enable the 'Ask Line' on your trading platform so spreads are always visible.",
        ],
        selfCheckQuestion: {
          prompt:
            "Which price (Bid or Ask) triggers the Stop-Loss on a Sell (short) position?",
          answer:
            "The Ask price triggers the closing buy order for a Sell position.",
        },
      },
      {
        id: "mch-402",
        categoryId: "trading-mechanics",
        code: "MCH-402",
        title: "Candlesticks & Multi-Timeframe Market Structure",
        durationMinutes: 11,
        level: "Core",
        briefIntro:
          "Read OHLC candlestick anatomy, trend structure (HH/HL vs. LH/LL), and top-down multi-timeframe alignment calmly.",
        objective:
          "Identify directional market structure on higher timeframes before refining entries.",
        sections: [
          {
            heading: "Reading Price Structure Objectively",
            body: "Each candlestick summarizes four facts for its period: Open, High, Low, and Close (OHLC). Wicks show price rejection; bodies show net directional conviction.",
            bullets: [
              "Uptrend Structure: Sequence of Higher Highs (HH) and Higher Lows (HL).",
              "Downtrend Structure: Sequence of Lower Lows (LL) and Lower Highs (LH).",
              "Consolidation / Range: Price oscillating between defined support and resistance boundaries.",
            ],
          },
          {
            heading: "Top-Down Timeframe Alignment",
            body: "Use a Higher Timeframe (Daily / 4-Hour) to map key levels and overall bias, a Mid Timeframe (1-Hour) for structural context, and a Lower Timeframe (15-Minute) strictly for clean risk placement—avoiding micro-chart noise.",
          },
        ],
        practicalExample: {
          label: "Chart Routine",
          title: "3-Step Pre-Session Marking Process",
          content:
            "1) Mark previous Daily High & Low. 2) Identify whether the 4H chart is trending or ranging. 3) Define your invalidation level BEFORE looking for any entry trigger.",
        },
        keyTakeaways: [
          "Structure tells you where your trade idea is invalidated—not a prediction of the future.",
          "Higher timeframe levels carry more institutional weight than 1-minute noise.",
          "Sitting in cash during unclear, choppy markets is an active risk-management decision.",
        ],
        selfCheckQuestion: {
          prompt:
            "What sequence of swing points defines a classic bullish uptrend?",
          answer:
            "A series of Higher Highs (HH) and Higher Lows (HL).",
        },
      },
      {
        id: "mch-403",
        categoryId: "trading-mechanics",
        code: "MCH-403",
        title: "Position Sizing, R-Multiples & Expectancy Math",
        durationMinutes: 10,
        level: "Applied",
        briefIntro:
          "Use the universal position-sizing formula and risk-to-reward math so no single trade can derail your account.",
        objective:
          "Compute exact lot sizes and evaluate strategy expectancy using R-multiples.",
        sections: [
          {
            heading: "The Universal Position Sizing Formula",
            body: "Professional traders never guess lot sizes. Risk is decided first as a fixed percentage (typically 0.5% to 1.0% of account equity), and lot size is derived from the stop-loss distance.",
            bullets: [
              "Risk Amount ($) = Account Balance × Risk % (e.g., $10,000 × 0.5% = $50).",
              "Lot Size = Risk Amount ($) ÷ (Stop-Loss in Pips × Pip Value per Standard Lot).",
              "R-Multiple: Express every outcome in units of initial risk R (-1R loss, +2R win, +3R win).",
            ],
          },
          {
            heading: "Expectancy & Win Rate Reality",
            body: "You do not need an 80% win rate to achieve positive mathematical expectancy. With an average 1:2 Risk-to-Reward ratio, a 45% win rate yields: (0.45 × 2R) - (0.55 × 1R) = +0.35R average per trade over a large sample size.",
          },
        ],
        practicalExample: {
          label: "Position Sizing Math",
          title: "Sizing a Trade with a 20-Pip Stop-Loss",
          content:
            "Account: $10,000 | Risk: 1% ($100) | Pair: EUR/USD ($10/pip per standard lot) | Stop-Loss: 20 pips -> Lot Size = $100 ÷ (20 × $10) = 0.50 lots. If stopped out, loss is strictly -$100 (-1R).",
        },
        keyTakeaways: [
          "Wider stop-losses require smaller lot sizes so dollar risk stays identical.",
          "Track performance in R-multiples to compare setups fairly across different account sizes.",
          "Positive expectancy requires sample size (30–100 trades) and disciplined execution.",
        ],
        selfCheckQuestion: {
          prompt:
            "If you double your stop-loss distance from 15 pips to 30 pips while keeping dollar risk fixed, what happens to your lot size?",
          answer:
            "Your lot size is cut in half so that your total dollar risk remains unchanged.",
        },
      },
    ],
  },
  {
    id: "trading-tools",
    moduleNumber: "05",
    code: "MOD-05",
    title: "Essential Trading Tools & Desk Setup",
    shortTitle: "Tools & Setup",
    badge: "Toolkit",
    accentColor: "#10B981",
    briefSummary:
      "Familiarize yourself with charting platforms, execution terminals, economic calendars, risk calculators, and digital trade journals.",
    milestoneTitle: "Crash Course Graduate",
    estimatedMinutes: 27,
    lessons: [
      {
        id: "tls-501",
        categoryId: "trading-tools",
        code: "TLS-501",
        title: "Charting & Execution Platforms (TradingView, MT5, cTrader)",
        durationMinutes: 10,
        level: "Beginner",
        briefIntro:
          "Understand why traders separate clean charting workspaces from broker execution terminals and how to organize your screen.",
        objective:
          "Configure a distraction-free charting and demo execution workflow.",
        sections: [
          {
            heading: "Analysis vs. Execution Software",
            body: "Modern desks commonly pair a dedicated charting suite with a regulated broker or prop-firm execution terminal.",
            bullets: [
              "TradingView: Industry-standard browser/desktop charting with multi-timeframe layouts, alerts, replay mode, and clean drawing tools.",
              "MetaTrader 4 & 5 (MT4/MT5): Widely supported execution terminals with automated order management and account history exports.",
              "cTrader & Match-Trader: Modern execution platforms featuring built-in risk/lot calculators and transparent depth-of-market views.",
            ],
          },
          {
            heading: "Keeping Charts Clean",
            body: "Avoid indicator clutter. Limit your workspace to clean candlesticks, session markers, key horizontal levels, and at most one or two objective tools you truly understand.",
          },
        ],
        practicalExample: {
          label: "Desk Workflow",
          title: "Two-Window Beginner Setup",
          content:
            "Left side / Tab 1: TradingView (Clean Daily, 4H, 1H charts + price alerts). Right side / Tab 2: MT5 or cTrader Demo Terminal strictly for executing pre-sized Limit/Market orders.",
        },
        keyTakeaways: [
          "Separate chart analysis from order clicking to prevent impulsive entries.",
          "Practice TradingView Bar Replay to study historical price action after market hours.",
          "Always double-check whether your terminal is logged into DEMO before testing new workflows.",
        ],
        selfCheckQuestion: {
          prompt:
            "Why do many disciplined traders analyze charts on TradingView before placing orders on MT5 or cTrader?",
          answer:
            "It creates a clean visual workspace and adds a deliberate pause between analysis and order execution, reducing impulsive clicks.",
        },
      },
      {
        id: "tls-502",
        categoryId: "trading-tools",
        code: "TLS-502",
        title: "Economic Calendars & Position Size Calculators",
        durationMinutes: 8,
        level: "Core",
        briefIntro:
          "Learn how to scan high-impact macro news schedules every morning and use lot-size calculators before every trade.",
        objective:
          "Build a 5-minute pre-session macro and risk-calculator checklist.",
        sections: [
          {
            heading: "Economic Calendar Discipline",
            body: "Macroeconomic announcements can move currency pairs 50–150 pips in seconds. Checking an economic calendar (such as Forex Factory or Investing.com) set to East Africa Time (UTC+3) is mandatory before every session.",
            bullets: [
              "Red-Folder High-Impact Events: US CPI (Inflation), Non-Farm Payrolls (NFP), FOMC / ECB / BoE interest rate decisions, and GDP releases.",
              "Risk Rule: Avoid opening new positions immediately before red-folder releases due to spread spikes and prop-firm news restrictions.",
            ],
          },
          {
            heading: "Position Size & Pip Calculators",
            body: "Use a verified position size calculator (or built-in cTrader risk tool) every single time you plan a trade—inputting account equity, risk %, stop-loss pips, and pair—so math errors never occur under pressure.",
          },
        ],
        practicalExample: {
          label: "Pre-Session Check",
          title: "09:45 EAT Morning Desk Checklist",
          content:
            "1) Sync economic calendar to EAT (UTC+3). 2) Highlight red-folder USD/EUR/GBP times on your chart. 3) Verify daily risk cap (e.g., max 1.5% daily loss) and open your lot-size calculator.",
        },
        keyTakeaways: [
          "Always configure your economic calendar timezone to East Africa Time (EAT / UTC+3).",
          "Never estimate lot size mentally—verify with a calculator before every trade.",
          "Macro calendar awareness also prevents accidental prop-firm news-rule breaches.",
        ],
        selfCheckQuestion: {
          prompt:
            "Name two high-impact US economic releases known for causing sudden FX spread widening and volatility.",
          answer:
            "US Consumer Price Index (CPI), Non-Farm Payrolls (NFP), or Federal Reserve (FOMC) interest rate decisions.",
        },
      },
      {
        id: "tls-503",
        categoryId: "trading-tools",
        code: "TLS-503",
        title: "Trade Journaling, Audits & Performance Tracking",
        durationMinutes: 9,
        level: "Applied",
        briefIntro:
          "Turn raw screen time into measurable improvement using structured trade logs, screenshots, and weekly review scorecards.",
        objective:
          "Set up an institutional-style trade journal to audit rule compliance and track mastery.",
        sections: [
          {
            heading: "What Belongs in Every Journal Entry",
            body: "A journal is not just a profit/loss tally—it is an objective feedback loop that exposes which setups work and which habits cost you money.",
            bullets: [
              "Trade Metadata: Date, session (EAT), pair, direction, setup type, and R-multiple outcome.",
              "Visual Evidence: Before-entry chart screenshot and post-close screenshot.",
              "Rule Compliance Score: Did you follow your checklist (Yes/No)? A losing trade that followed all rules is a GOOD execution; a winning trade that broke rules is a dangerous habit.",
              "Psychological Notes: Record sleep quality, focus level, FOMO, or hesitation.",
            ],
          },
          {
            heading: "The Weekly Sunday Desk Audit",
            body: "Spend 30 minutes every weekend tagging your top 3 mistakes and top 3 well-executed trades. After 60 days of clean logs, you will have real statistical proof of whether you are ready for advanced tracks or prop evaluations.",
          },
        ],
        practicalExample: {
          label: "Audit Metric",
          title: "Separating Outcome from Execution Quality",
          content:
            "Tag each trade 'A+ Process' or 'Rule Breach'. Tracking your compliance rate (target >= 90%) builds discipline far faster than obsessing over daily dollar swings.",
        },
        keyTakeaways: [
          "What gets measured gets improved: journal every demo trade from day one.",
          "Grade yourself on rule adherence, not just whether a single trade won or lost.",
          "A 60-day clean journal is the strongest foundation before any prop-firm evaluation.",
        ],
        selfCheckQuestion: {
          prompt:
            "Why is a winning trade that ignored your stop-loss and position sizing rules still considered poor execution?",
          answer:
            "Because it reinforces undisciplined habits that eventually lead to large account drawdowns over a bigger sample of trades.",
        },
      },
    ],
  },
] as const;

export const ACADEMY_WEBINARS: readonly AcademyWebinar[] = [
  {
    id: "web-prop-firm-decode",
    badge: "Featured Live Webinar",
    status: "live",
    statusLabel: "Upcoming Live",
    title: "Inside Prop Firms & Funded Accounts: Rules, Drawdown & Payout Reality",
    categoryTag: "Prop Firms & Funded Accounts",
    hostName: "David Kamau, CFA",
    hostRole: "Head of Risk Curriculum · Nairobi Desk",
    dateLabel: "Thu, 24 Dec",
    timeEat: "19:00 – 20:30 EAT",
    durationLabel: "90 mins · Live Q&A",
    seatsTaken: 164,
    seatsTotal: 220,
    imageUrl: "/images/events/speaker-qa-mic.jpg",
    imageAlt:
      "Lead trading educator speaking with a microphone during a live interactive prop-firm Q&A webinar",
    briefIntro:
      "A candid educational breakdown of how modern proprietary trading firms structure 1-step and 2-step evaluations, daily drawdown limits, and funded payout rules.",
    agendaPoints: [
      "Live walkthrough of a real prop-firm rulebook and common hidden breach traps",
      "Worked spreadsheet math for static vs. trailing drawdown on $10K–$100K accounts",
      "How to build a 60-day audit journal before attempting any challenge",
      "Open student Q&A session (strictly educational, no signals)",
    ],
    roomBriefing:
      "Your seat is confirmed. The live interactive broadcast room link opens 15 minutes before 19:00 EAT, and a reminder summary is saved to your student record.",
  },
  {
    id: "web-trading-mechanics-lab",
    badge: "Weekly Execution Clinic",
    status: "live",
    statusLabel: "Upcoming Live",
    title: "Trading Mechanics Lab: Order Types, Market Structure & Position Sizing",
    categoryTag: "Basics & Mechanics",
    hostName: "Grace Wambui",
    hostRole: "Senior Market Structure Instructor",
    dateLabel: "Sat, 26 Dec",
    timeEat: "11:00 – 12:15 EAT",
    durationLabel: "75 mins · Chart Demo",
    seatsTaken: 92,
    seatsTotal: 150,
    imageUrl: "/images/programs/prop-firm-evaluation-lab.jpg",
    imageAlt:
      "Multi-screen trading workspace displaying candlestick structure and technical risk levels",
    briefIntro:
      "Hands-on demonstration of Bid/Ask spreads, Limit vs. Stop orders, multi-timeframe structure marking, and real-time lot-size calculation on demo charts.",
    agendaPoints: [
      "Live TradingView + MT5 demo workspace demonstration",
      "Calculating lot sizes across EUR/USD, GBP/JPY, and Gold (XAU/USD)",
      "Marking Higher-Timeframe bias without over-complicating charts",
    ],
    roomBriefing:
      "Seat reserved! Bring a notebook or open a demo chart—we will walk through 3 live position-sizing exercises together.",
  },
  {
    id: "web-desk-tools-setup",
    badge: "On-Demand Studio Replay",
    status: "replay",
    statusLabel: "On-Demand Replay",
    title: "Essential Trading Toolkit: TradingView, Economic Calendar & Journal Setup",
    categoryTag: "Tools & Workspace",
    hostName: "Brian Ochieng",
    hostRole: "Trading Operations & Analytics Mentor",
    dateLabel: "Available Anytime",
    timeEat: "Self-Paced · HD Replay",
    durationLabel: "48 mins · Guided Setup",
    seatsTaken: 318,
    seatsTotal: 500,
    imageUrl: "/images/programs/foundations-chart-study.jpg",
    imageAlt:
      "Organized trading study desk with laptop charts, tablet market display, and written journal",
    briefIntro:
      "Step-by-step orientation showing beginners how to configure TradingView layouts, East Africa Time macro calendars, risk calculators, and a weekly journal template.",
    agendaPoints: [
      "Clean TradingView chart template and price-alert workflow",
      "Syncing red-folder macro news calendars to Nairobi time (UTC+3)",
      "Setting up your weekly trade audit spreadsheet",
    ],
    roomBriefing:
      "Replay unlocked in your study record. Follow the 3-step desk checklist alongside Module 05 of the Crash Course.",
  },
] as const;

export const ALL_LESSON_IDS = new Set<string>(
  FULL_COURSE_CATEGORIES.flatMap((cat) => cat.lessons.map((lesson) => lesson.id)),
);

export const ALL_WEBINAR_IDS = new Set<string>(
  ACADEMY_WEBINARS.map((webinar) => webinar.id),
);

/**
 * Strips full lesson content for unauthenticated visitors so the page is strictly
 * read-only with brief intros on both server render and client payload.
 */
export function getPublicCourseCategories(): PublicCourseCategory[] {
  return FULL_COURSE_CATEGORIES.map((category) => ({
    id: category.id,
    moduleNumber: category.moduleNumber,
    code: category.code,
    title: category.title,
    shortTitle: category.shortTitle,
    badge: category.badge,
    accentColor: category.accentColor,
    briefSummary: category.briefSummary,
    milestoneTitle: category.milestoneTitle,
    estimatedMinutes: category.estimatedMinutes,
    lessons: category.lessons.map((lesson) => ({
      id: lesson.id,
      categoryId: lesson.categoryId,
      code: lesson.code,
      title: lesson.title,
      durationMinutes: lesson.durationMinutes,
      level: lesson.level,
      briefIntro: lesson.briefIntro,
      objective: lesson.objective,
    })),
  }));
}

/**
 * Strips interactive room briefings and detailed agenda for signed-out visitors.
 */
export function getPublicWebinars(): AcademyWebinar[] {
  return ACADEMY_WEBINARS.map((w) => ({
    id: w.id,
    badge: w.badge,
    status: w.status,
    statusLabel: w.statusLabel,
    title: w.title,
    categoryTag: w.categoryTag,
    hostName: w.hostName,
    hostRole: w.hostRole,
    dateLabel: w.dateLabel,
    timeEat: w.timeEat,
    durationLabel: w.durationLabel,
    seatsTaken: w.seatsTaken,
    seatsTotal: w.seatsTotal,
    imageUrl: w.imageUrl,
    imageAlt: w.imageAlt,
    briefIntro: w.briefIntro,
  }));
}

export function getFullWebinars(): AcademyWebinar[] {
  return ACADEMY_WEBINARS.map((w) => ({ ...w }));
}
