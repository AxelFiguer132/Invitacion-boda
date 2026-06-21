"use client";

import { useRef, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Props = {
  label: string;
  folder: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

type UploadPayload = {
  bucket: string;
  objectPath: string;
  token: string;
  publicUrl: string;
};

export function AudioUploadField({
  label,
  folder,
  value,
  onChange,
  placeholder = "https://ejemplo.com/musica.mp3",
}: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(file: File | null) {
    if (!file) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/storage/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folder,
          filename: file.name,
          contentType: file.type,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        data?: UploadPayload;
      };

      if (!response.ok || !payload.ok || !payload.data) {
        setError(payload.error ?? "No se pudo obtener la URL de subida.");
        return;
      }

      const supabase = createSupabaseBrowserClient();
      const { error: uploadError } = await supabase.storage
        .from(payload.data.bucket)
        .uploadToSignedUrl(payload.data.objectPath, payload.data.token, file, {
          upsert: true,
        });

      if (uploadError) {
        setError(uploadError.message);
        return;
      }

      onChange(payload.data.publicUrl);
    } catch {
      setError("Error de red al subir archivo de música.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="block text-sm text-[#304233]">
      <span className="mb-1 block font-medium">{label}</span>
      <div className="flex flex-col gap-2 rounded-xl border border-[#7d9b76]/20 bg-white p-3">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-[#7d9b76]/20 bg-white px-3 py-2 text-sm text-[#304233]"
          placeholder={placeholder}
        />
        <div className="flex items-center gap-3 mt-1">
          <button
            type="button"
            disabled={loading}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-full bg-[#7d9b76] px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-[#6c8766] active:scale-[0.98] disabled:opacity-50 cursor-pointer shadow-sm border border-[#7d9b76]"
          >
            {loading ? "Subiendo música..." : "Subir archivo de audio (.mp3)"}
          </button>
          {value ? (
            <span className="text-xs text-[#3f6b45] truncate max-w-xs font-medium">
              ✓ Canción seleccionada
            </span>
          ) : (
            <span className="text-xs text-[#8a9e88] truncate max-w-xs">
              Sin archivo de música cargado
            </span>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/x-m4a,audio/m4a,audio/*"
          disabled={loading}
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            void handleFileChange(file);
            e.currentTarget.value = "";
          }}
          style={{ display: "none" }}
          className="hidden"
        />
        {loading ? <p className="text-xs text-[#60775c] mt-1">Subiendo audio...</p> : null}
        {error ? <p className="text-xs text-red-600 mt-1">{error}</p> : null}
      </div>
    </div>
  );
}
