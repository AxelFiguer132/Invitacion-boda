"use client";

import { useState } from "react";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { StatusModal } from "@/components/admin/status-modal";

type VenueDto = {
  name: string;
  address: string;
  mapsUrl: string;
  startTime: string;
  coverImagePath?: string | null;
};

const ERROR_MAPPING: Record<string, { title: string; message: string }> = {
  VENUE_NAME_REQUIRED: {
    title: "Nombre Requerido",
    message: "El nombre de la locación es obligatorio y debe tener al menos 3 caracteres.",
  },
  VENUE_ADDRESS_REQUIRED: {
    title: "Dirección Requerida",
    message: "La dirección es obligatoria y debe tener al menos 6 caracteres.",
  },
  INVALID_MAPS_URL: {
    title: "Enlace de Mapas Inválido",
    message: "La URL de Google Maps no es válida. Asegúrate de copiar un enlace completo (comenzando con http:// o https://).",
  },
  INVALID_START_TIME: {
    title: "Hora Inválida",
    message: "La hora ingresada no es válida. Asegúrate de usar un formato de hora de 24 horas.",
  },
};

function normalizeTime(value?: string | null) {
  if (!value) {
    return "";
  }

  if (/^\d{2}:\d{2}$/.test(value)) {
    return value;
  }

  if (/^\d{2}:\d{2}:\d{2}/.test(value)) {
    return value.slice(0, 5);
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString().slice(11, 16);
}

export function VenueForm({
  venueType,
  title,
  initialData,
}: {
  venueType: "ceremony" | "reception";
  title: string;
  initialData: VenueDto | null;
}) {
  const [form, setForm] = useState<VenueDto>({
    name: initialData?.name ?? "",
    address: initialData?.address ?? "",
    mapsUrl: initialData?.mapsUrl ?? "",
    startTime: normalizeTime(initialData?.startTime),
    coverImagePath: initialData?.coverImagePath ?? "",
  });
  
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"success" | "error">("success");
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  function setField<K extends keyof VenueDto>(key: K, value: VenueDto[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    setLoading(true);

    try {
      const response = await fetch(`/api/admin/venues/${venueType}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        const errKey = payload.error ?? "GENERIC_ERROR";
        const errDetail = ERROR_MAPPING[errKey] ?? {
          title: "Error de Validación",
          message: payload.error ?? "No se pudo guardar la locación.",
        };
        setModalTitle(errDetail.title);
        setModalMessage(errDetail.message);
        setModalType("error");
        setModalOpen(true);
        return;
      }

      setModalTitle("¡Guardado Exitoso!");
      setModalMessage(`La información de la ${title.toLowerCase()} se ha guardado correctamente.`);
      setModalType("success");
      setModalOpen(true);
    } catch {
      setModalTitle("Error de Red");
      setModalMessage("No pudimos conectar con el servidor. Por favor, intenta de nuevo.");
      setModalType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-[2rem] section-shell px-5 py-6">
      <h2 className="font-display text-3xl text-[#304233]">{title}</h2>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-[#304233]">
          <span className="mb-1 block font-medium">Nombre</span>
          <input
            value={form.name}
            onChange={(e) => setField("name", e.target.value)}
            className="w-full rounded-xl border border-[#7d9b76]/20 bg-white px-3 py-2"
          />
        </label>

        <label className="text-sm text-[#304233]">
          <span className="mb-1 block font-medium">Hora</span>
          <input
            type="time"
            value={form.startTime}
            onChange={(e) => setField("startTime", e.target.value)}
            className="w-full rounded-xl border border-[#7d9b76]/20 bg-white px-3 py-2"
          />
        </label>
      </div>

      <label className="mt-4 block text-sm text-[#304233]">
        <span className="mb-1 block font-medium">Direccion</span>
        <input
          value={form.address}
          onChange={(e) => setField("address", e.target.value)}
          className="w-full rounded-xl border border-[#7d9b76]/20 bg-white px-3 py-2"
        />
      </label>

      <label className="mt-4 block text-sm text-[#304233]">
        <span className="mb-1 block font-medium">URL Google Maps</span>
        <input
          value={form.mapsUrl}
          onChange={(e) => setField("mapsUrl", e.target.value)}
          className="w-full rounded-xl border border-[#7d9b76]/20 bg-white px-3 py-2"
        />
      </label>

      <div className="mt-4">
        <ImageUploadField
          label="Imagen principal"
          folder={`venues/${venueType}`}
          value={form.coverImagePath ?? ""}
          onChange={(value) => setField("coverImagePath", value)}
          placeholder="https://..."
        />
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={loading}
        className="mt-5 rounded-full bg-[#7d9b76] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60 transition-all active:scale-[0.98]"
      >
        {loading ? "Guardando..." : "Guardar"}
      </button>

      <StatusModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        type={modalType}
        title={modalTitle}
        message={modalMessage}
      />
    </section>
  );
}
