"use client";

import { useState } from "react";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { StatusModal } from "@/components/admin/status-modal";

type DressCodeDto = {
  title: string;
  description: string;
  adultsOnly: boolean;
  adultsOnlyMessage: string;
  referenceImagePath: string | null;
};

const ERROR_MAPPING: Record<string, { title: string; message: string }> = {
  DRESS_CODE_TITLE_REQUIRED: {
    title: "Título Requerido",
    message: "El título del código de vestimenta es obligatorio y debe tener al menos 3 caracteres.",
  },
  DRESS_CODE_DESCRIPTION_REQUIRED: {
    title: "Descripción Requerida",
    message: "La descripción es obligatoria y debe tener al menos 8 caracteres.",
  },
  ADULTS_ONLY_MESSAGE_REQUIRED: {
    title: "Mensaje Requerido",
    message: "El mensaje de eventos exclusivos para adultos es obligatorio y debe tener al menos 8 caracteres.",
  },
};

export function DressCodeForm({ initialData }: { initialData: DressCodeDto | null }) {
  const [form, setForm] = useState<DressCodeDto>({
    title: initialData?.title ?? "",
    description: initialData?.description ?? "",
    adultsOnly: initialData?.adultsOnly ?? true,
    adultsOnlyMessage: initialData?.adultsOnlyMessage ?? "",
    referenceImagePath: initialData?.referenceImagePath ?? "",
  });
  
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"success" | "error">("success");
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  async function handleSave() {
    setLoading(true);

    try {
      const response = await fetch("/api/admin/dress-code", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        const errKey = payload.error ?? "GENERIC_ERROR";
        const errDetail = ERROR_MAPPING[errKey] ?? {
          title: "Error de Validación",
          message: payload.error ?? "No se pudo guardar la configuración.",
        };
        setModalTitle(errDetail.title);
        setModalMessage(errDetail.message);
        setModalType("error");
        setModalOpen(true);
        return;
      }

      setModalTitle("¡Guardado Exitoso!");
      setModalMessage("El código de vestimenta se ha guardado correctamente.");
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
      <h2 className="font-display text-3xl text-[#304233]">Codigo de vestimenta</h2>

      <div className="mt-5 grid gap-4">
        <label className="text-sm text-[#304233]">
          <span className="mb-1 block font-medium">Titulo</span>
          <input
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            className="w-full rounded-xl border border-[#7d9b76]/20 bg-white px-3 py-2"
          />
        </label>

        <label className="text-sm text-[#304233]">
          <span className="mb-1 block font-medium">Descripcion</span>
          <textarea
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            className="min-h-24 w-full rounded-xl border border-[#7d9b76]/20 bg-white px-3 py-2"
          />
        </label>

        <label className="flex items-center gap-2 text-sm text-[#304233]">
          <input
            type="checkbox"
            checked={form.adultsOnly}
            onChange={(e) => setForm((prev) => ({ ...prev, adultsOnly: e.target.checked }))}
          />
          Solo adultos
        </label>

        <label className="text-sm text-[#304233]">
          <span className="mb-1 block font-medium">Mensaje solo adultos</span>
          <textarea
            value={form.adultsOnlyMessage}
            onChange={(e) => setForm((prev) => ({ ...prev, adultsOnlyMessage: e.target.value }))}
            className="min-h-24 w-full rounded-xl border border-[#7d9b76]/20 bg-white px-3 py-2"
          />
        </label>

        <ImageUploadField
          label="Imagen de referencia"
          folder="dress-code"
          value={form.referenceImagePath ?? ""}
          onChange={(value) => setForm((prev) => ({ ...prev, referenceImagePath: value }))}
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
