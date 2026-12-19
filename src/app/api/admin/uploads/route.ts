import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  detectImageMimeType,
  MAX_IMAGE_FILE_BYTES,
  MAX_UPLOAD_FILES_PER_REQUEST,
  sanitizeUploadFilename,
} from "@/lib/media-upload";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid multipart form upload." },
      { status: 400 },
    );
  }

  const rawEntries = [
    ...formData.getAll("files"),
    ...formData.getAll("file"),
  ];
  const files = rawEntries.filter(
    (entry): entry is File => entry instanceof File,
  );

  if (files.length === 0) {
    return NextResponse.json(
      { ok: false, message: "Please choose at least one image file to upload." },
      { status: 400 },
    );
  }

  if (files.length > MAX_UPLOAD_FILES_PER_REQUEST) {
    return NextResponse.json(
      {
        ok: false,
        message: `You can upload at most ${MAX_UPLOAD_FILES_PER_REQUEST} images at once.`,
      },
      { status: 400 },
    );
  }

  const prepared: {
    filename: string;
    mimeType: string;
    size: number;
    data: Uint8Array<ArrayBuffer>;
  }[] = [];

  for (const file of files) {
    if (file.size <= 0) {
      return NextResponse.json(
        { ok: false, message: `"${file.name || "File"}" is empty.` },
        { status: 400 },
      );
    }

    if (file.size > MAX_IMAGE_FILE_BYTES) {
      return NextResponse.json(
        {
          ok: false,
          message: `"${file.name || "Image"}" exceeds the 5 MB file size limit.`,
        },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const detectedMime = detectImageMimeType(bytes);
    if (!detectedMime) {
      return NextResponse.json(
        {
          ok: false,
          message: `"${file.name || "File"}" must be a valid JPEG, PNG, WebP, or GIF image.`,
        },
        { status: 400 },
      );
    }

    prepared.push({
      filename: sanitizeUploadFilename(file.name, detectedMime),
      mimeType: detectedMime,
      size: bytes.byteLength,
      data: bytes,
    });
  }

  try {
    const created = await Promise.all(
      prepared.map((item) =>
        prisma.mediaAsset.create({
          data: {
            filename: item.filename,
            mimeType: item.mimeType,
            size: item.size,
            data: item.data,
            uploadedBy: guard.admin.id,
          },
          select: {
            id: true,
            filename: true,
            mimeType: true,
            size: true,
          },
        }),
      ),
    );

    return NextResponse.json(
      {
        ok: true,
        items: created.map((asset) => ({
          id: asset.id,
          url: `/api/media/${asset.id}`,
          filename: asset.filename,
          mimeType: asset.mimeType,
          size: asset.size,
        })),
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[admin/uploads] Failed saving uploaded media:", error);
    return NextResponse.json(
      { ok: false, message: "Could not save uploaded image(s)." },
      { status: 500 },
    );
  }
}
