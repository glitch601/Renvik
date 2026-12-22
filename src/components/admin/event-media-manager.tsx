"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Images,
  Loader2,
  Star,
  Upload,
  X,
} from "lucide-react";
import { EVENT_IMAGE_PRESETS } from "@/lib/academy-content";
import {
  ACCEPTED_IMAGE_INPUT,
  buildEventPhotoList,
  isUploadedMediaUrl,
  MAX_EVENT_GALLERY_IMAGES,
  MAX_IMAGE_FILE_BYTES,
} from "@/lib/media-upload";

interface EventMediaManagerProps {
  title: string;
  badge: string;
  category: string;
  imageUrl: string;
  galleryImages: string[];
  disabled?: boolean;
  onChange: (next: { imageUrl: string; galleryImages: string[] }) => void;
  onNotify?: (type: "success" | "error", text: string) => void;
}

export function EventMediaManager({
  title,
  badge,
  category,
  imageUrl,
  galleryImages,
  disabled = false,
  onChange,
  onNotify,
}: EventMediaManagerProps) {
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const [uploadingTarget, setUploadingTarget] = useState<
    "cover" | "gallery" | null
  >(null);
  const [dragActive, setDragActive] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [localError, setLocalError] = useState<string | null>(null);
  const [presetToAdd, setPresetToAdd] = useState("");

  const allPhotos = buildEventPhotoList(imageUrl, galleryImages);
  const safePreviewIndex = previewIndex < allPhotos.length ? previewIndex : 0;
  const previewSrc = allPhotos[safePreviewIndex] ?? imageUrl;
  const isPresetCover = EVENT_IMAGE_PRESETS.some((p) => p.value === imageUrl);
  const remainingGallerySlots = Math.max(
    0,
    MAX_EVENT_GALLERY_IMAGES - galleryImages.length,
  );

  async function uploadFiles(
    fileList: FileList | File[],
    mode: "cover" | "gallery",
  ) {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setLocalError(null);

    const filesToUpload = mode === "cover" ? files.slice(0, 1) : files;

    if (mode === "gallery" && filesToUpload.length > remainingGallerySlots) {
      const msg =
        remainingGallerySlots === 0
          ? `Maximum of ${MAX_EVENT_GALLERY_IMAGES} additional gallery images reached.`
          : `Only ${remainingGallerySlots} more gallery image slot(s) available.`;
      setLocalError(msg);
      onNotify?.("error", msg);
      return;
    }

    for (const file of filesToUpload) {
      if (file.size > MAX_IMAGE_FILE_BYTES) {
        const msg = `"${file.name}" exceeds the 5 MB limit.`;
        setLocalError(msg);
        onNotify?.("error", msg);
        return;
      }
    }

    setUploadingTarget(mode);
    try {
      const formData = new FormData();
      for (const file of filesToUpload) {
        formData.append("files", file);
      }

      const res = await fetch("/api/admin/uploads", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !Array.isArray(data.items)) {
        const msg = data.message || "Could not upload image(s).";
        setLocalError(msg);
        onNotify?.("error", msg);
        return;
      }

      const uploadedUrls: string[] = data.items
        .map((item: { url?: string }) => item.url)
        .filter((u: unknown): u is string => typeof u === "string");

      if (uploadedUrls.length === 0) {
        setLocalError("Upload succeeded but returned no image URL.");
        return;
      }

      if (mode === "cover") {
        const nextCover = uploadedUrls[0];
        if (!nextCover) return;
        const nextGallery = galleryImages.filter((u) => u !== nextCover);
        onChange({ imageUrl: nextCover, galleryImages: nextGallery });
        setPreviewIndex(0);
        onNotify?.(
          "success",
          "Cover image uploaded. Save the event to publish changes.",
        );
      } else {
        const dedupedAdditions = uploadedUrls.filter(
          (url) => url !== imageUrl && !galleryImages.includes(url),
        );
        const nextGallery = [...galleryImages, ...dedupedAdditions].slice(
          0,
          MAX_EVENT_GALLERY_IMAGES,
        );
        onChange({ imageUrl, galleryImages: nextGallery });
        if (dedupedAdditions.length > 0) {
          setPreviewIndex(nextGallery.length);
        }
        onNotify?.(
          "success",
          `Added ${dedupedAdditions.length} event image${dedupedAdditions.length === 1 ? "" : "s"}. Save the event to publish.`,
        );
      }
    } catch {
      const msg = "Network error while uploading image(s).";
      setLocalError(msg);
      onNotify?.("error", msg);
    } finally {
      setUploadingTarget(null);
      if (coverInputRef.current) coverInputRef.current.value = "";
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    }
  }

  function handleSetAsCover(targetUrl: string) {
    if (targetUrl === imageUrl) return;
    const nextGallery = [
      imageUrl,
      ...galleryImages.filter((u) => u !== targetUrl),
    ].slice(0, MAX_EVENT_GALLERY_IMAGES);
    onChange({ imageUrl: targetUrl, galleryImages: nextGallery });
    setPreviewIndex(0);
  }

  function handleRemoveGalleryImage(targetUrl: string) {
    const nextGallery = galleryImages.filter((u) => u !== targetUrl);
    onChange({ imageUrl, galleryImages: nextGallery });
    setPreviewIndex((prev) => Math.min(prev, nextGallery.length));
  }

  function handleMoveGalleryImage(indexInGallery: number, direction: -1 | 1) {
    const targetIdx = indexInGallery + direction;
    if (targetIdx < 0 || targetIdx >= galleryImages.length) return;
    const nextGallery = [...galleryImages];
    const [moved] = nextGallery.splice(indexInGallery, 1);
    if (!moved) return;
    nextGallery.splice(targetIdx, 0, moved);
    onChange({ imageUrl, galleryImages: nextGallery });
    setPreviewIndex(targetIdx + 1);
  }

  function handleAddPresetToGallery(url: string) {
    if (!url) return;
    setLocalError(null);
    if (url === imageUrl || galleryImages.includes(url)) {
      setLocalError("That image is already attached to this event.");
      setPresetToAdd("");
      return;
    }
    if (remainingGallerySlots <= 0) {
      setLocalError(
        `Maximum of ${MAX_EVENT_GALLERY_IMAGES} additional gallery images reached.`,
      );
      setPresetToAdd("");
      return;
    }
    const nextGallery = [...galleryImages, url];
    onChange({ imageUrl, galleryImages: nextGallery });
    setPreviewIndex(nextGallery.length);
    setPresetToAdd("");
  }

  const isUploading = uploadingTarget !== null;

  return (
    <div className="space-y-3">
      {/* Hidden file inputs */}
      <input
        ref={coverInputRef}
        type="file"
        accept={ACCEPTED_IMAGE_INPUT}
        disabled={disabled || isUploading}
        onChange={(e) => {
          if (e.target.files) {
            void uploadFiles(e.target.files, "cover");
          }
        }}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept={ACCEPTED_IMAGE_INPUT}
        multiple
        disabled={disabled || isUploading}
        onChange={(e) => {
          if (e.target.files) {
            void uploadFiles(e.target.files, "gallery");
          }
        }}
        className="hidden"
      />

      {/* Live Cover / Gallery Preview */}
      <div
        className="relative h-[156px] w-full overflow-hidden rounded-xl bg-[#041522]"
        style={{ border: "1px solid var(--line)" }}
      >
        <Image
          src={previewSrc}
          alt="Selected event image preview"
          fill
          sizes="460px"
          unoptimized={isUploadedMediaUrl(previewSrc)}
          className="object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(6,11,28,0.88) 0%, rgba(6,11,28,0.18) 55%, rgba(6,11,28,0.38) 100%)",
          }}
        />

        {/* Top Bar Overlay */}
        <div className="absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={disabled || isUploading}
            onClick={() => coverInputRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#F1F5FF] transition-colors hover:bg-sky-500/35 disabled:opacity-60"
            style={{
              backgroundColor: "rgba(6, 11, 28, 0.8)",
              border: "1px solid rgba(56, 189, 248, 0.45)",
              backdropFilter: "blur(6px)",
            }}
          >
            {uploadingTarget === "cover" ? (
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
            )}
            <span>
              {uploadingTarget === "cover"
                ? "Uploading..."
                : "Upload Cover"}
            </span>
          </button>

          <span
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold text-[#F1F5FF]"
            style={{
              backgroundColor: "rgba(6, 11, 28, 0.78)",
              border: "1px solid rgba(148, 163, 184, 0.32)",
            }}
          >
            <Images className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
            {safePreviewIndex === 0
              ? `Cover · 1/${allPhotos.length}`
              : `Gallery · ${safePreviewIndex + 1}/${allPhotos.length}`}
          </span>
        </div>

        {/* Preview Prev/Next Controls when multiple images exist */}
        {allPhotos.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() =>
                setPreviewIndex(
                  (safePreviewIndex - 1 + allPhotos.length) % allPhotos.length,
                )
              }
              aria-label="Preview previous event image"
              className="absolute top-1/2 left-2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 text-[#F1F5FF] hover:bg-white/20"
              style={{
                backgroundColor: "rgba(6, 11, 28, 0.75)",
                border: "1px solid rgba(148, 163, 184, 0.3)",
              }}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                setPreviewIndex((safePreviewIndex + 1) % allPhotos.length)
              }
              aria-label="Preview next event image"
              className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 text-[#F1F5FF] hover:bg-white/20"
              style={{
                backgroundColor: "rgba(6, 11, 28, 0.75)",
                border: "1px solid rgba(148, 163, 184, 0.3)",
              }}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        ) : null}

        {/* Bottom Caption Preview */}
        <div className="pointer-events-none absolute right-3 bottom-2.5 left-3">
          <span className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#38BDF8]">
            {badge || "Upcoming Event"} &bull; {category}
          </span>
          <p className="font-editorial m-0 truncate text-[14.5px] font-semibold text-[#F1F5FF]">
            {title || "Event Title Preview"}
          </p>
        </div>
      </div>

      {/* Cover Image Selector & Upload Row */}
      <div
        className="space-y-2.5 rounded-xl p-3"
        style={{
          backgroundColor: "var(--input)",
          border: "1px solid var(--line)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="m-0 block text-[12px] font-semibold">
            Cover Image &amp; Event Photo Gallery
          </label>
          <span className="text-[11px]" style={{ color: "var(--muted)" }}>
            {allPhotos.length} photo{allPhotos.length === 1 ? "" : "s"} &bull;
            up to {MAX_EVENT_GALLERY_IMAGES + 1} total
          </span>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <select
            aria-label="Cover image preset"
            value={isPresetCover ? imageUrl : "__custom__"}
            onChange={(e) => {
              const val = e.target.value;
              if (val === "__custom__") return;
              const nextGallery = galleryImages.filter((u) => u !== val);
              onChange({ imageUrl: val, galleryImages: nextGallery });
              setPreviewIndex(0);
            }}
            disabled={disabled || isUploading}
            className="field-input field-input-compact flex-1"
          >
            {!isPresetCover ? (
              <option value="__custom__">Custom Uploaded Cover Image</option>
            ) : null}
            {EVENT_IMAGE_PRESETS.map((preset) => (
              <option key={preset.value} value={preset.value}>
                Preset: {preset.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={disabled || isUploading}
            onClick={() => coverInputRef.current?.click()}
            className="btn-secondary h-9 shrink-0 px-3 text-[12px]"
          >
            {uploadingTarget === "cover" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>Change Cover</span>
          </button>
        </div>

        {/* Drag-and-Drop / Multi-Image Upload Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled && !isUploading && remainingGallerySlots > 0) {
              setDragActive(true);
            }
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            if (disabled || isUploading) return;
            if (e.dataTransfer.files?.length) {
              void uploadFiles(e.dataTransfer.files, "gallery");
            }
          }}
          className="flex flex-col items-center justify-between gap-2 rounded-lg px-3 py-2.5 transition-colors sm:flex-row"
          style={{
            border: dragActive
              ? "1.5px dashed var(--label)"
              : "1.5px dashed var(--line)",
            backgroundColor: dragActive
              ? "rgba(14, 165, 233, 0.1)"
              : "transparent",
          }}
        >
          <div className="min-w-0 text-center sm:text-left">
            <p
              className="m-0 text-[12px] font-semibold"
              style={{ color: "var(--text)" }}
            >
              Add more images to this event
            </p>
            <p className="m-0 text-[11px]" style={{ color: "var(--muted)" }}>
              Drop JPG, PNG, WebP, or GIF (max 5 MB each) or pick multiple files
            </p>
          </div>
          <button
            type="button"
            disabled={disabled || isUploading || remainingGallerySlots === 0}
            onClick={() => galleryInputRef.current?.click()}
            className="btn-secondary h-8 shrink-0 px-3 text-[11.5px]"
          >
            {uploadingTarget === "gallery" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {uploadingTarget === "gallery"
                ? "Uploading..."
                : "Add Photos"}
            </span>
          </button>
        </div>

        {/* Quick add preset photo to gallery */}
        <div className="flex items-center gap-2">
          <select
            aria-label="Add preset photo to event gallery"
            value={presetToAdd}
            onChange={(e) => handleAddPresetToGallery(e.target.value)}
            disabled={disabled || isUploading || remainingGallerySlots === 0}
            className="field-input field-input-compact flex-1 text-[12px]"
          >
            <option value="">+ Also add a built-in photo to gallery...</option>
            {EVENT_IMAGE_PRESETS.filter(
              (preset) =>
                preset.value !== imageUrl &&
                !galleryImages.includes(preset.value),
            ).map((preset) => (
              <option key={preset.value} value={preset.value}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>

        {localError ? (
          <p className="m-0 text-[11.5px] font-medium text-[#FB7185]">
            {localError}
          </p>
        ) : null}

        {/* Attached Photos Thumbnail Grid */}
        <div className="grid grid-cols-3 gap-2 pt-1 sm:grid-cols-4">
          {allPhotos.map((photoUrl, idx) => {
            const isCover = idx === 0;
            const isSelected = idx === safePreviewIndex;
            const galleryIdx = idx - 1;
            return (
              <div
                key={`${photoUrl}-${idx}`}
                className="group relative overflow-hidden rounded-lg bg-[#041522]"
                style={{
                  border: isSelected
                    ? "2px solid var(--label)"
                    : "1px solid var(--line)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setPreviewIndex(idx)}
                  aria-label={
                    isCover
                      ? "Preview cover image"
                      : `Preview gallery photo ${idx}`
                  }
                  className="relative block h-16 w-full cursor-pointer border-0 bg-transparent p-0"
                >
                  <Image
                    src={photoUrl}
                    alt=""
                    fill
                    sizes="120px"
                    unoptimized={isUploadedMediaUrl(photoUrl)}
                    className="object-cover"
                  />
                </button>

                {isCover ? (
                  <span
                    className="pointer-events-none absolute top-1 left-1 rounded px-1.5 py-0.5 text-[9px] font-bold tracking-[0.06em] uppercase text-[#F1F5FF]"
                    style={{
                      backgroundColor: "rgba(14, 165, 233, 0.88)",
                    }}
                  >
                    Cover
                  </span>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={disabled || isUploading}
                      onClick={() => handleSetAsCover(photoUrl)}
                      title="Set as Cover Image"
                      aria-label="Set as cover image"
                      className="absolute top-1 left-1 flex h-5 cursor-pointer items-center gap-0.5 rounded border-0 px-1.5 text-[9px] font-bold text-[#F1F5FF] transition-colors hover:bg-sky-500"
                      style={{ backgroundColor: "rgba(6, 11, 28, 0.82)" }}
                    >
                      <Star className="h-2.5 w-2.5 text-[#FBBF24]" aria-hidden="true" />
                      <span>Cover</span>
                    </button>

                    <button
                      type="button"
                      disabled={disabled || isUploading}
                      onClick={() => handleRemoveGalleryImage(photoUrl)}
                      title="Remove image"
                      aria-label="Remove image from event"
                      className="absolute top-1 right-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border-0 text-[#F1F5FF] transition-colors hover:bg-rose-500"
                      style={{ backgroundColor: "rgba(6, 11, 28, 0.82)" }}
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>

                    {galleryImages.length > 1 ? (
                      <div className="absolute right-1 bottom-1 flex gap-0.5">
                        {galleryIdx > 0 ? (
                          <button
                            type="button"
                            disabled={disabled || isUploading}
                            onClick={() =>
                              handleMoveGalleryImage(galleryIdx, -1)
                            }
                            aria-label="Move image left"
                            className="flex h-4 w-4 cursor-pointer items-center justify-center rounded border-0 text-[#F1F5FF]"
                            style={{ backgroundColor: "rgba(6, 11, 28, 0.82)" }}
                          >
                            <ChevronLeft className="h-3 w-3" />
                          </button>
                        ) : null}
                        {galleryIdx < galleryImages.length - 1 ? (
                          <button
                            type="button"
                            disabled={disabled || isUploading}
                            onClick={() =>
                              handleMoveGalleryImage(galleryIdx, 1)
                            }
                            aria-label="Move image right"
                            className="flex h-4 w-4 cursor-pointer items-center justify-center rounded border-0 text-[#F1F5FF]"
                            style={{ backgroundColor: "rgba(6, 11, 28, 0.82)" }}
                          >
                            <ChevronRight className="h-3 w-3" />
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
