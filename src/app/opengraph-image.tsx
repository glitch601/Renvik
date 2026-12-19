import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { BRAND_NAME } from "@/lib/brand";

export const alt = `${BRAND_NAME} — Institutional Forex & Prop-Firm Trading Academy in Kenya`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const logoPath = path.join(
    process.cwd(),
    "public",
    "images",
    "renvik-logo-dark.png",
  );
  const logoBuffer = await readFile(logoPath);
  const logoDataUri = `data:image/png;base64,${logoBuffer.toString("base64")}`;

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
        <div style={{ display: "flex", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoDataUri}
            alt={BRAND_NAME}
            width={248}
            height={58}
            style={{ objectFit: "contain" }}
          />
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
            Institutional Trading Academy · Nairobi &amp; Global
          </div>
          <div
            style={{
              fontSize: "56px",
              fontWeight: 800,
              lineHeight: 1.08,
              maxWidth: "940px",
            }}
          >
            Structured Trading Education Built Like a Financial School.
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "#9FB0CF",
              maxWidth: "860px",
              lineHeight: 1.4,
            }}
          >
            Forex programs, Nairobi workshops, and prop-firm risk management for
            students, proprietary trading firms, and institutional partners.
          </div>
        </div>

        <div style={{ fontSize: "18px", color: "#9FB0CF" }}>
          Educational only · No signals or financial advice · Trading carries a
          high risk of loss.
        </div>
      </div>
    ),
    { ...size },
  );
}
