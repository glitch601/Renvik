import { NextResponse } from "next/server";
import { isAllowedImageMimeType } from "@/lib/media-upload";
import { prisma } from "@/lib/prisma";

const MEDIA_ID_RE = /^[A-Za-z0-9_-]{8,40}$/;

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!MEDIA_ID_RE.test(id)) {
    return NextResponse.json(
      { ok: false, message: "Invalid media identifier." },
      { status: 400 },
    );
  }

  const asset = await prisma.mediaAsset.findUnique({
    where: { id },
    select: {
      id: true,
      mimeType: true,
      size: true,
      data: true,
    },
  });

  if (!asset || !isAllowedImageMimeType(asset.mimeType)) {
    return NextResponse.json(
      { ok: false, message: "Image not found." },
      { status: 404 },
    );
  }

  const etag = `"media-${asset.id}"`;
  if (request.headers.get("if-none-match") === etag) {
    return new NextResponse(null, {
      status: 304,
      headers: {
        ETag: etag,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  return new NextResponse(new Uint8Array(asset.data), {
    status: 200,
    headers: {
      "Content-Type": asset.mimeType,
      "Content-Length": String(asset.size),
      "Cache-Control": "public, max-age=31536000, immutable",
      ETag: etag,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
