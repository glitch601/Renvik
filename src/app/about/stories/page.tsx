import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { auth } from "@/lib/auth";
import { getActiveContactChannels } from "@/lib/academy-content";
import { SiteHeader } from "@/components/site-header";
import { StoriesArchiveGrid } from "@/components/about/stories-archive-grid";
import { PortfolioFooter } from "@/components/portfolio/portfolio-footer";
import { ABOUT_SEO_KEYWORDS, STUDENT_TESTIMONIALS } from "@/content/about";
import { APP_URL, BRAND_NAME } from "@/lib/brand";

const storiesTitle =
  "Student Articles & Success Stories | Mentees Who Walked With Us";
const storiesDescription = `Read full articles and verified experiences from students and mentees mentored by ${BRAND_NAME} across Africa and worldwide — including FundedNext and Deriv evaluation graduates.`;

export const metadata: Metadata = {
  title: storiesTitle,
  description: storiesDescription,
  keywords: [
    ...ABOUT_SEO_KEYWORDS,
    "The Trader's Guild student articles",
    "student success stories forex mentorship",
  ],
  alternates: { canonical: "/about/stories" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/about/stories",
    siteName: BRAND_NAME,
    title: `${storiesTitle} | ${BRAND_NAME}`,
    description: storiesDescription,
  },
};

export const dynamic = "force-dynamic";

const baseUrl = APP_URL.replace(/\/$/, "");

const storiesJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": `${baseUrl}/about/stories#collection`,
  url: `${baseUrl}/about/stories`,
  name: `${BRAND_NAME} Student Articles & Success Stories`,
  description: storiesDescription,
  mainEntity: {
    "@type": "ItemList",
    itemListElement: STUDENT_TESTIMONIALS.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Article",
        headline: item.articleHeadline,
        author: { "@type": "Person", name: item.name },
        articleBody: item.storyParagraphs.join(" "),
      },
    })),
  },
};

export default async function StudentStoriesPage() {
  const [session, contactChannels] = await Promise.all([
    auth().catch(() => null),
    getActiveContactChannels(),
  ]);
  const isSignedIn = Boolean(session?.user?.id);
  const isAdmin = session?.user?.role === "ADMIN";
  const primaryHref = isSignedIn ? "/dashboard" : "/auth#signup";

  return (
    <div className="editorial-grid-bg min-h-dvh">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(storiesJsonLd) }}
      />
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />

      <main id="main-content" className="landing-body-gradient w-full">
        <div className="mx-auto w-full max-w-[1680px] space-y-12 px-4 py-12 sm:px-6 lg:px-8 lg:py-16 xl:px-10">
          <div className="space-y-4">
            <Link
              href="/about"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold no-underline hover:underline"
              style={{ color: "var(--label)" }}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to About {BRAND_NAME}
            </Link>

            <p className="landing-eyebrow m-0">
              Verified Mentee Archive &middot; {STUDENT_TESTIMONIALS.length}{" "}
              Featured Articles
            </p>
            <h1
              className="font-editorial m-0 max-w-[22ch] font-semibold leading-[1.06]"
              style={{
                color: "var(--text)",
                fontSize: "clamp(34px, 4.6vw, 60px)",
              }}
            >
              Stories from traders who{" "}
              <em className="italic" style={{ color: "var(--p1)" }}>
                walked with us.
              </em>
            </h1>
            <p
              className="m-0 max-w-[66ch] text-[17.5px] leading-[1.78] sm:text-[19px]"
              style={{ color: "var(--muted)" }}
            >
              Full articles and verified reflections from students across{" "}
              <span className="font-medium" style={{ color: "var(--label)" }}>
                Africa and worldwide
              </span>{" "}
              sharing what changed when they committed to{" "}
              <span className="font-medium" style={{ color: "var(--p1)" }}>
                risk discipline, journaling, and structured mentorship
              </span>
              .
            </p>
          </div>

          <StoriesArchiveGrid stories={STUDENT_TESTIMONIALS} />

          <section
            aria-label="Start your mentorship journey"
            className="arch-grid p-8 text-center sm:p-12"
            style={{
              backgroundImage:
                "radial-gradient(600px 260px at 50% 0%, rgba(60, 215, 157, 0.14), transparent 72%)",
            }}
          >
            <h2
              className="font-editorial m-0 font-semibold leading-[1.1]"
              style={{
                color: "var(--text)",
                fontSize: "clamp(26px, 3.2vw, 40px)",
              }}
            >
              Write your own chapter with {BRAND_NAME}
            </h2>
            <p
              className="mx-auto mt-3 mb-0 max-w-[54ch] text-[15px] leading-[1.68]"
              style={{ color: "var(--muted)" }}
            >
              Create your free account to access our structured curriculum, live
              sessions, and FundedNext &amp; Deriv aligned mentorship tracks.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href={primaryHref}
                className="btn-primary h-11 px-6 text-[14.5px] no-underline"
              >
                <span>
                  {isSignedIn ? "Go to Dashboard" : "Create Free Account"}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/about"
                className="btn-secondary h-11 px-6 text-[14.5px] no-underline"
              >
                Back to About Us
              </Link>
            </div>
          </section>
        </div>
      </main>

      <PortfolioFooter activePage="about" contactChannels={contactChannels} />
    </div>
  );
}
