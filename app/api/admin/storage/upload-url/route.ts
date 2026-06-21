import { NextResponse } from "next/server";

import { createSignedImageUpload } from "@/lib/admin/services/storage-service";

type Body = {
  folder?: string;
  filename?: string;
  contentType?: string;
};

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/ogg",
  "audio/x-m4a",
  "audio/m4a",
]);

export async function POST(req: Request) {
  let body: Body;

  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const filename = body.filename?.trim();
  const contentType = body.contentType?.trim().toLowerCase();

  if (!filename || !contentType) {
    return NextResponse.json({ error: "FILENAME_AND_CONTENT_TYPE_REQUIRED" }, { status: 400 });
  }

  if (!ALLOWED_TYPES.has(contentType)) {
    return NextResponse.json({ error: "INVALID_CONTENT_TYPE" }, { status: 400 });
  }

  try {
    const signed = await createSignedImageUpload({
      folder: body.folder?.trim() || "uploads",
      filename,
      contentType,
    });

    return NextResponse.json({ ok: true, data: signed });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "SIGNED_UPLOAD_ERROR" },
      { status: 500 },
    );
  }
}
