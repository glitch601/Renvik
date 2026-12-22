"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { buildEventPhotoList, isUploadedMediaUrl } from "@/lib/media-upload";

interface EventImageGalleryProps {
  title: string;
  badge: string;
  coverUrl: string;
  galleryImages?: readonly string[] | null;
  className?: string;
  sizes?: string;
}

export function EventImageGallery({
  title,
  badge,
  coverUrl,
  galleryImages,
  className = "relative min-h-[190px] w-full shrink-0 sm:w-[42%]",
  sizes = "(max-width: 640px) 100vw, 280px",
}: EventImageGalleryProps) {
  const photos = useMemo(
    () => buildEventPhotoList(coverUrl, galleryImages),
    [coverUrl, galleryImages],
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeIndex = activeIndex < photos.length ? activeIndex : 0;
  const activeSrc = photos[safeIndex] ?? coverUrl;
  const hasMultiple = photos.length > 1;

  const goTo = useCallback(
    (next: number) => {
      if (photos.length <= 1) return;
      setActiveIndex(((next % photos.length) + photos.length) % photos.length);
    },
    [photos.length],
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goTo(safeIndex + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(safeIndex - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, goTo, safeIndex]);

  return (
    <>
      <div className={`group overflow-hidden bg-[#041522] ${className}`}>
        <Image
          src={activeSrc}
          alt={
            hasMultiple
              ? `${title} — photo ${safeIndex + 1} of ${photos.length}`
              : title
          }
          fill
          sizes={sizes}
          unoptimized={isUploadedMediaUrl(activeSrc)}
          onClick={hasMultiple ? () => setLightboxOpen(true) : undefined}
          className={`object-cover transition-transform duration-300 ${
            hasMultiple ? "cursor-pointer group-hover:scale-[1.02]" : ""
          }`}
        />

        <span
          className="pointer-events-none absolute top-3 left-3 z-10 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase text-[#F1F5FF]"
          style={{
            backgroundColor: "rgba(6, 11, 28, 0.82)",
            border: "1px solid rgba(56, 189, 248, 0.4)",
          }}
        >
          {badge}
        </span>

        {hasMultiple ? (
          <>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`View all ${photos.length} photos for ${title}`}
              className="absolute top-3 right-3 z-10 inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold text-[#F1F5FF] transition-colors hover:bg-sky-500/30"
              style={{
                backgroundColor: "rgba(6, 11, 28, 0.82)",
                border: "1px solid rgba(148, 163, 184, 0.38)",
              }}
            >
              <Images className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
              <span>
                {safeIndex + 1}/{photos.length}
              </span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goTo(safeIndex - 1);
              }}
              aria-label="Previous event photo"
              className="absolute top-1/2 left-2 z-10 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 text-[#F1F5FF] opacity-90 transition-opacity hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
              style={{
                backgroundColor: "rgba(6, 11, 28, 0.78)",
                border: "1px solid rgba(148, 163, 184, 0.35)",
              }}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goTo(safeIndex + 1);
              }}
              aria-label="Next event photo"
              className="absolute top-1/2 right-2 z-10 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 text-[#F1F5FF] opacity-90 transition-opacity hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
              style={{
                backgroundColor: "rgba(6, 11, 28, 0.78)",
                border: "1px solid rgba(148, 163, 184, 0.35)",
              }}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <div
              className="absolute right-0 bottom-0 left-0 z-10 flex items-center justify-center gap-1.5 px-3 py-2"
              style={{
                background:
                  "linear-gradient(to top, rgba(6, 11, 28, 0.78), transparent)",
              }}
            >
              {photos.map((photoUrl, idx) => (
                <button
                  key={`${photoUrl}-${idx}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(idx);
                  }}
                  aria-label={`Show photo ${idx + 1} of ${photos.length}`}
                  aria-current={idx === safeIndex ? "true" : undefined}
                  className="cursor-pointer rounded-full border-0 p-0 transition-all"
                  style={{
                    height: "6px",
                    width: idx === safeIndex ? "18px" : "6px",
                    backgroundColor:
                      idx === safeIndex
                        ? "#38BDF8"
                        : "rgba(241, 245, 255, 0.5)",
                  }}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>

      {lightboxOpen && hasMultiple ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photo gallery`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          style={{
            backgroundColor: "rgba(4, 9, 24, 0.88)",
            backdropFilter: "blur(8px)",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[#070E22]"
            style={{ border: "1px solid rgba(148, 163, 184, 0.25)" }}
          >
            <div
              className="flex items-center justify-between gap-3 px-4 py-3"
              style={{ borderBottom: "1px solid rgba(148, 163, 184, 0.18)" }}
            >
              <div className="min-w-0">
                <p className="m-0 text-[10.5px] font-bold tracking-[0.12em] uppercase text-[#38BDF8]">
                  {badge} &bull; Photo {safeIndex + 1} of {photos.length}
                </p>
                <h3 className="font-editorial m-0 truncate text-[15.5px] font-semibold text-[#F1F5FF]">
                  {title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close photo gallery"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 text-[#F1F5FF] transition-colors hover:bg-white/10"
                style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative h-[52vh] min-h-[280px] w-full bg-[#040814] sm:h-[62vh]">
              <Image
                src={activeSrc}
                alt={`${title} — photo ${safeIndex + 1} of ${photos.length}`}
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                unoptimized={isUploadedMediaUrl(activeSrc)}
                className="object-contain"
              />
              <button
                type="button"
                onClick={() => goTo(safeIndex - 1)}
                aria-label="Previous photo"
                className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 text-[#F1F5FF] transition-colors hover:bg-white/20"
                style={{
                  backgroundColor: "rgba(6, 11, 28, 0.8)",
                  border: "1px solid rgba(148, 163, 184, 0.32)",
                }}
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => goTo(safeIndex + 1)}
                aria-label="Next photo"
                className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 text-[#F1F5FF] transition-colors hover:bg-white/20"
                style={{
                  backgroundColor: "rgba(6, 11, 28, 0.8)",
                  border: "1px solid rgba(148, 163, 184, 0.32)",
                }}
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div
              className="flex gap-2 overflow-x-auto p-3"
              style={{ borderTop: "1px solid rgba(148, 163, 184, 0.18)" }}
            >
              {photos.map((photoUrl, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <button
                    key={`${photoUrl}-thumb-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View photo ${idx + 1}`}
                    className="relative h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-lg p-0 transition-opacity"
                    style={{
                      border: isSelected
                        ? "2px solid #38BDF8"
                        : "1px solid rgba(148, 163, 184, 0.28)",
                      opacity: isSelected ? 1 : 0.65,
                    }}
                  >
                    <Image
                      src={photoUrl}
                      alt=""
                      fill
                      sizes="80px"
                      unoptimized={isUploadedMediaUrl(photoUrl)}
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
