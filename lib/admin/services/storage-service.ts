import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";

type SignedUploadRequest = {
  folder: string;
  filename: string;
  contentType: string;
};

type SignedUploadResponse = {
  bucket: string;
  objectPath: string;
  token: string;
  publicUrl: string;
};

const DEFAULT_BUCKET = "wedding-assets";

let bucketReady = false;

function sanitizeSegment(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-_./]/g, "-")
    .replace(/\/{2,}/g, "/")
    .replace(/^\/+|\/+$/g, "");
}

function getExtension(filename: string, contentType: string) {
  const dotIndex = filename.lastIndexOf(".");

  if (dotIndex > -1 && dotIndex < filename.length - 1) {
    return filename.slice(dotIndex + 1).toLowerCase();
  }

  if (contentType === "image/png") {
    return "png";
  }

  if (contentType === "image/webp") {
    return "webp";
  }

  if (contentType === "audio/mpeg" || contentType === "audio/mp3") {
    return "mp3";
  }

  if (contentType === "audio/wav") {
    return "wav";
  }

  if (contentType === "audio/ogg") {
    return "ogg";
  }

  return "jpg";
}

async function ensureBucketExists() {
  if (bucketReady) {
    return;
  }

  const supabase = createSupabaseAdminClient();
  const { data: existing } = await supabase.storage.getBucket(DEFAULT_BUCKET);

  const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/ogg",
    "audio/x-m4a",
    "audio/m4a"
  ];

  if (!existing) {
    const { error } = await supabase.storage.createBucket(DEFAULT_BUCKET, {
      public: true,
      fileSizeLimit: "15MB",
      allowedMimeTypes,
    });

    if (error && !error.message.toLowerCase().includes("already exists")) {
      throw new Error(`BUCKET_CREATE_FAILED:${error.message}`);
    }
  } else {
    await supabase.storage.updateBucket(DEFAULT_BUCKET, {
      public: true,
      fileSizeLimit: "15MB",
      allowedMimeTypes,
    }).catch(() => {
      // Ignorar fallas silenciosamente si el cliente no puede actualizar
    });
  }

  bucketReady = true;
}

export async function createSignedImageUpload(
  input: SignedUploadRequest,
): Promise<SignedUploadResponse> {
  await ensureBucketExists();

  const supabase = createSupabaseAdminClient();
  const folder = sanitizeSegment(input.folder || "uploads");
  const extension = getExtension(input.filename, input.contentType);
  const objectPath = `${folder}/${Date.now()}-${crypto.randomUUID()}.${extension}`;

  const { data, error } = await supabase.storage
    .from(DEFAULT_BUCKET)
    .createSignedUploadUrl(objectPath);

  if (error || !data?.token) {
    throw new Error(`SIGNED_UPLOAD_FAILED:${error?.message ?? "UNKNOWN"}`);
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(DEFAULT_BUCKET).getPublicUrl(objectPath);

  return {
    bucket: DEFAULT_BUCKET,
    objectPath,
    token: data.token,
    publicUrl,
  };
}
