import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { BRAND_NAME, FOUNDING_YEAR, LEGACY_BRAND_NAME } from "@/lib/brand";

export const alt = `${BRAND_NAME} — Global Institutional Forex & Prop-Firm Trading Academy`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const markPath = path.join(
    process.cwd(),
    "public",
    "images",
    "renvik-mark-dark.png",
  );
  const markBuffer = await readFile(markPath);
  const markDataUri = `data:image/png;base64,${markBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          backgroundColor: "#060B1C",
          backgroundImage:
            "radial-gradient(circle at 82% 18%, rgba(37,99,235,0.28), transparent 55%), radial-gradient(circle at 8% 92%, rgba(14,165,233,0.22), transparent 55%)",
          color: "#F1F5FF",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={markDataUri}
              alt={BRAND_NAME}
              width={56}
              height={56}
              style={{ objectFit: "contain" }}
            />
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "8px",
                color: "#FFFFFF",
              }}
            >
              <span
                style={{
                  fontSize: "30px",
                  fontWeight: 800,
                  letterSpacing: "0.02em",
                }}
              >
                THE TRADER&apos;S
              </span>
              <span
                style={{
                  fontSize: "30px",
                  fontWeight: 500,
                  letterSpacing: "0.02em",
                  color: "#E2E8F0",
                }}
              >
                GUILD
              </span>
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#CBD5E1",
                  marginTop: "2px",
                }}
              >
                TM
              </span>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: "15px",
              color: "#9FB0CF",
              border: "1px solid rgba(120, 150, 210, 0.35)",
              borderRadius: "999px",
              padding: "8px 18px",
            }}
          >
            {`Est. ${FOUNDING_YEAR} · Formerly ${LEGACY_BRAND_NAME}`}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "18px",
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "#38BDF8",
              fontWeight: 700,
            }}
          >
            Global Prop-Firm Talent Incubator &amp; FinTech Risk Academy
          </div>
          <div
            style={{
              fontSize: "54px",
              fontWeight: 800,
              lineHeight: 1.08,
              maxWidth: "980px",
            }}
          >
            Institutional Trading Education &amp; Funded Desk Readiness.
          </div>
          <div
            style={{
              fontSize: "23px",
              color: "#9FB0CF",
              maxWidth: "920px",
              lineHeight: 1.4,
            }}
          >
            AI-audited risk governance, multi-asset execution labs, and global
            cohort sponsorships connecting disciplined traders with leading
            proprietary trading firms.
          </div>
        </div>

        <div style={{ fontSize: "18px", color: "#9FB0CF" }}>
          100% Educational · Zero trade signals · Serving 38+ countries across
          UTC, GMT &amp; EST sessions.
        </div>
      </div>
    ),
    { ...size },
  );
}
