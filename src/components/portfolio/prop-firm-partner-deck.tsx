"use client";

import { useState } from "react";
import {
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Copy,
  Handshake,
  Mail,
  Megaphone,
  ShieldCheck,
  Users,
} from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";

export interface PartnerTier {
  id: string;
  name: string;
  badge: string;
  idealFor: string;
  reachSummary: string;
  deliverables: readonly string[];
  interactionFormat: string;
}

export interface AudienceMetric {
  value: string;
  label: string;
  detail: string;
}

export function PropFirmPartnerDeck({
  sectionId,
  context,
  eyebrow,
  title,
  subtitle,
  metrics,
  tiers,
  whyPartnerPoints,
}: {
  sectionId: string;
  context: "events" | "programs";
  eyebrow: string;
  title: string;
  subtitle: string;
  metrics: readonly AudienceMetric[];
  tiers: readonly PartnerTier[];
  whyPartnerPoints: readonly { title: string; body: string }[];
}) {
  const [selectedTierId, setSelectedTierId] = useState(tiers[0]?.id ?? "");
  const [firmName, setFirmName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [goal, setGoal] = useState(
    context === "events"
      ? "Nairobi Flagship Event Title Sponsorship & Live AMA Booth"
      : "Co-Branded Cohort Sponsorship & Prop-Firm Readiness Scholarships",
  );
  const [notes, setNotes] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const selectedTier =
    tiers.find((t) => t.id === selectedTierId) ?? tiers[0];

  function buildBriefText(): string {
    return [
      `Partnership & Advertising Inquiry — ${BRAND_NAME} (${context === "events" ? "Events Portfolio" : "Programs Portfolio"})`,
      `Prop Firm / Brand: ${firmName.trim() || "[Firm Name]"}`,
      `Contact Email: ${contactEmail.trim() || "[Contact Email]"}`,
      `Selected Package: ${selectedTier?.name ?? "Custom Partnership"}`,
      `Primary Activation Goal: ${goal}`,
      `Notes / Target Launch Window: ${notes.trim() || "Requesting full Kenya & East Africa Media Kit, audience demographics, and 2026–2027 event/cohort calendar."}`,
    ].join("\n");
  }

  async function handleCopyBrief() {
    try {
      await navigator.clipboard.writeText(buildBriefText());
      setCopied(true);
      setSubmitted(true);
      window.setTimeout(() => setCopied(false), 3200);
    } catch {
      setSubmitted(true);
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
  }

  const mailtoHref = `mailto:partnerships@tradeacademy.ke?subject=${encodeURIComponent(
    `Prop Firm Partnership & Advert Inquiry — ${firmName.trim() || BRAND_NAME}`,
  )}&body=${encodeURIComponent(buildBriefText())}`;

  return (
    <section
      id={sectionId}
      className="scroll-mt-20 space-y-8"
      aria-labelledby={`${sectionId}-heading`}
    >
      {/* Top Prospectus Section */}
      <div className="relative">
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.15em] uppercase"
              style={{
                backgroundColor: "rgba(251, 191, 36, 0.14)",
                color: "var(--status)",
                border: "1px solid var(--line)",
              }}
            >
              <Handshake className="h-3.5 w-3.5" aria-hidden="true" />
              {eyebrow}
            </span>
            <span
              className="rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.08em] uppercase"
              style={{
                backgroundColor: "var(--input)",
                color: "var(--label)",
                border: "1px solid var(--line)",
              }}
            >
              Prop Firms &bull; Brokers &bull; Fintech &bull; Liquidity Partners
            </span>
          </div>

          <h2
            id={`${sectionId}-heading`}
            className="font-heading mt-4 mb-3 max-w-[28ch] text-[26px] leading-[1.15] font-extrabold tracking-[-0.025em] sm:text-[36px]"
            style={{ color: "var(--text)" }}
          >
            {title}
          </h2>
          <p
            className="m-0 max-w-[74ch] text-[15px] leading-[1.7]"
            style={{ color: "var(--muted)" }}
          >
            {subtitle}
          </p>

          {/* Commercial Audience & Pipeline Metrics */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-[20px] p-4 sm:p-5"
                style={{
                  backgroundColor: "var(--input)",
                  border: "1px solid var(--line)",
                }}
              >
                <p
                  className="font-heading m-0 text-[28px] font-extrabold tracking-[-0.03em]"
                  style={{ color: "var(--label)" }}
                >
                  {m.value}
                </p>
                <p
                  className="mt-1 mb-0 text-[13.5px] font-bold"
                  style={{ color: "var(--text)" }}
                >
                  {m.label}
                </p>
                <p
                  className="mt-1 mb-0 text-[12.5px] leading-[1.5]"
                  style={{ color: "var(--muted)" }}
                >
                  {m.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Why Prop Firms Choose Our Community */}
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {whyPartnerPoints.map((pt, i) => (
              <div
                key={pt.title}
                className="rounded-[20px] p-5"
                style={{
                  backgroundColor: "var(--input)",
                  border: "1px solid var(--line)",
                }}
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#0EA5E9]/15">
                  {i === 0 ? (
                    <ShieldCheck
                      className="h-4 w-4"
                      style={{ color: "var(--label)" }}
                      aria-hidden="true"
                    />
                  ) : i === 1 ? (
                    <Megaphone
                      className="h-4 w-4"
                      style={{ color: "var(--status)" }}
                      aria-hidden="true"
                    />
                  ) : (
                    <BarChart3
                      className="h-4 w-4"
                      style={{ color: "#34D399" }}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <h3
                  className="font-heading m-0 text-[16px] font-bold"
                  style={{ color: "var(--text)" }}
                >
                  {pt.title}
                </h3>
                <p
                  className="mt-2 mb-0 text-[13.5px] leading-[1.6]"
                  style={{ color: "var(--muted)" }}
                >
                  {pt.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Sponsorship & Advert Activation Tiers + Inquiry Builder */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
        {/* Left: Tier Explorer */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p
                className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
                style={{ color: "var(--label)" }}
              >
                Advertising &amp; Brand Activation Formats
              </p>
              <h3
                className="font-heading mt-1 mb-0 text-[22px] font-extrabold tracking-[-0.02em]"
                style={{ color: "var(--text)" }}
              >
                Built for Prop-Firm Interactions &amp; Conversion
              </h3>
            </div>
            <Award
              className="h-6 w-6 shrink-0"
              style={{ color: "var(--status)" }}
              aria-hidden="true"
            />
          </div>

          {/* Tier Tabs */}
          <div
            role="tablist"
            aria-label="Partnership packages"
            className="mt-5 flex flex-wrap gap-2"
          >
            {tiers.map((tier) => {
              const active = tier.id === selectedTier?.id;
              return (
                <button
                  key={tier.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSelectedTierId(tier.id)}
                  className={
                    active
                      ? "btn-primary h-9 px-4 text-[12.5px]"
                      : "btn-secondary h-9 px-4 text-[12.5px]"
                  }
                >
                  {tier.name}
                </button>
              );
            })}
          </div>

          {selectedTier ? (
            <div
              key={selectedTier.id}
              className="text-carousel-enter mt-6 rounded-[20px] p-5 sm:p-6"
              style={{
                backgroundColor: "var(--input)",
                border: "1px solid var(--line)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.1em] uppercase"
                  style={{
                    backgroundColor: "rgba(14, 165, 233, 0.14)",
                    color: "var(--label)",
                  }}
                >
                  {selectedTier.badge}
                </span>
                <span
                  className="inline-flex items-center gap-1.5 text-[12px] font-semibold"
                  style={{ color: "var(--status)" }}
                >
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  {selectedTier.reachSummary}
                </span>
              </div>

              <h4
                className="font-heading mt-3 mb-1 text-[19px] font-extrabold"
                style={{ color: "var(--text)" }}
              >
                {selectedTier.name}
              </h4>
              <p
                className="m-0 text-[13.5px]"
                style={{ color: "var(--muted)" }}
              >
                <strong style={{ color: "var(--text)" }}>Ideal for:</strong>{" "}
                {selectedTier.idealFor}
              </p>

              <ul className="mt-4 mb-0 space-y-2.5 p-0 list-none">
                {selectedTier.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[13.5px] leading-[1.55]"
                    style={{ color: "var(--text)" }}
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div
                className="mt-5 rounded-xl p-3.5 text-[13px] leading-[1.55]"
                style={{
                  backgroundColor: "rgba(14, 165, 233, 0.08)",
                  border: "1px solid var(--line)",
                  color: "var(--muted)",
                }}
              >
                <strong style={{ color: "var(--label)" }}>
                  Live Trader Interaction Format:
                </strong>{" "}
                {selectedTier.interactionFormat}
              </div>
            </div>
          ) : null}

          <p
            className="mt-4 mb-0 text-[12px] leading-[1.55]"
            style={{ color: "var(--muted)" }}
          >
            Transparency note: All sponsorships and advertising integrations are
            clearly disclosed to our community. {BRAND_NAME} remains strictly
            educational — no trade signals, managed funds, or guaranteed returns.
          </p>
        </div>

        {/* Right: Interactive Partnership & Advert Proposal Builder */}
        <div className="glass-card p-6 sm:p-8 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Briefcase
              className="h-4 w-4"
              style={{ color: "var(--label)" }}
              aria-hidden="true"
            />
            <p
              className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
              style={{ color: "var(--label)" }}
            >
              Direct Commercial Desk
            </p>
          </div>
          <h3
            className="font-heading mt-1.5 mb-2 text-[21px] font-extrabold tracking-[-0.02em]"
            style={{ color: "var(--text)" }}
          >
            Request Media Kit &amp; Book an Activation
          </h3>
          <p
            className="mt-0 mb-5 text-[13.5px] leading-[1.55]"
            style={{ color: "var(--muted)" }}
          >
            Build a fast partnership brief for our Nairobi commercial &amp;
            events team to receive our full East Africa trader demographics deck,
            rate card, and upcoming Q1–Q4 dates.
          </p>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label
                htmlFor={`${sectionId}-firm`}
                className="mb-1.5 block text-[12.5px] font-semibold"
                style={{ color: "var(--text)" }}
              >
                Prop Firm / Trading Brand Name
              </label>
              <input
                id={`${sectionId}-firm`}
                type="text"
                value={firmName}
                onChange={(e) => setFirmName(e.target.value)}
                placeholder="e.g. Apex / Funding Desk / Regional Broker"
                className="field-input px-3.5"
              />
            </div>

            <div>
              <label
                htmlFor={`${sectionId}-email`}
                className="mb-1.5 block text-[12.5px] font-semibold"
                style={{ color: "var(--text)" }}
              >
                Partnerships / Marketing Email
              </label>
              <input
                id={`${sectionId}-email`}
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="partnerships@yourpropfirm.com"
                className="field-input px-3.5"
              />
            </div>

            <div>
              <label
                htmlFor={`${sectionId}-goal`}
                className="mb-1.5 block text-[12.5px] font-semibold"
                style={{ color: "var(--text)" }}
              >
                Campaign &amp; Interaction Focus
              </label>
              <select
                id={`${sectionId}-goal`}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="field-input px-3.5"
              >
                <option value="Nairobi Flagship Event Title Sponsorship & Live AMA Booth">
                  Nairobi Flagship Event Title Sponsorship &amp; Live AMA Booth
                </option>
                <option value="Co-Branded Cohort Sponsorship & Prop-Firm Readiness Scholarships">
                  Co-Branded Cohort Sponsorship &amp; Readiness Scholarships
                </option>
                <option value="Live Demo Trading Competition & Challenge Voucher Activation">
                  Live Demo Trading Competition &amp; Challenge Vouchers
                </option>
                <option value="Digital Portal Adverts, Newsletter & Regional Webinar Co-Host">
                  Digital Adverts, Newsletter &amp; Webinar Co-Host
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor={`${sectionId}-notes`}
                className="mb-1.5 block text-[12.5px] font-semibold"
                style={{ color: "var(--text)" }}
              >
                Target Quarter / Custom Goals
              </label>
              <textarea
                id={`${sectionId}-notes`}
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share your target Kenya cities, speaker interest, or challenge voucher campaign..."
                className="field-input h-auto py-2.5 px-3.5"
              />
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <a
                href={mailtoHref}
                onClick={() => setSubmitted(true)}
                className="btn-primary h-10 flex-1 px-4 text-[13.5px] no-underline"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Send Partnership Brief
              </a>
              <button
                type="button"
                onClick={handleCopyBrief}
                className="btn-secondary h-10 px-4 text-[13px]"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                {copied ? "Brief Copied!" : "Copy Brief"}
              </button>
            </div>

            {submitted ? (
              <div
                role="status"
                className="rounded-xl p-3 text-[12.5px] leading-[1.5]"
                style={{
                  backgroundColor: "rgba(52, 211, 153, 0.12)",
                  border: "1px solid rgba(52, 211, 153, 0.35)",
                  color: "var(--text)",
                }}
              >
                Partnership brief prepared for{" "}
                <strong>{selectedTier?.name}</strong>. Use your email client or
                paste the copied brief directly to{" "}
                <span style={{ color: "var(--label)" }}>
                  partnerships@tradeacademy.ke
                </span>
                .
              </div>
            ) : null}
          </form>
        </div>
      </div>
    </section>
  );
}
