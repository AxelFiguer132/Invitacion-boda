"use client";

import { useState } from "react";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { StatusModal } from "@/components/admin/status-modal";

type StoryRow = {
  id: string;
  orderIndex: number;
  title: string;
  description: string;
  imagePath: string | null;
  eventDate: string | Date | null;
};

type StoryForm = {
  title: string;
  description: string;
  imagePath: string;
  eventDate: string;
};

const ERROR_MAPPING: Record<string, { title: string; message: string }> = {
  STORY_TITLE_REQUIRED: {
    title: "Título Requerido",
    message: "El título del elemento de historia es obligatorio y debe tener al menos 3 caracteres.",
  },
  STORY_DESCRIPTION_REQUIRED: {
    title: "Descripción Requerida",
    message: "La descripción es obligatoria y debe tener al menos 8 caracteres.",
  },
  STORY_EVENT_DATE_INVALID: {
    title: "Fecha Inválida",
    message: "La fecha ingresada para el elemento de historia no es válida.",
  },
};

function normalizeDate(value: string | Date | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString().slice(0, 10);
}

export function StoryManager({ initialData }: { initialData: StoryRow[] }) {
  const [items, setItems] = useState<StoryRow[]>(initialData);
  const [loading, setLoading] = useState(false);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"success" | "error">("success");
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  const [createForm, setCreateForm] = useState<StoryForm>({
    title: "",
    description: "",
    imagePath: "",
    eventDate: "",
  });

  async function refreshList() {
    const response = await fetch("/api/admin/story");
    const payload = (await response.json()) as { data: StoryRow[] };
    setItems(payload.data ?? []);
  }

  async function createItem() {
    setLoading(true);

    try {
      const response = await fetch("/api/admin/story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: createForm.title,
          description: createForm.description,
          imagePath: createForm.imagePath,
          eventDate: createForm.eventDate || null,
        }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        const errKey = payload.error ?? "GENERIC_ERROR";
        const errDetail = ERROR_MAPPING[errKey] ?? {
          title: "Error de Validación",
          message: payload.error ?? "No se pudo crear el elemento de historia.",
        };
        setModalTitle(errDetail.title);
        setModalMessage(errDetail.message);
        setModalType("error");
        setModalOpen(true);
        return;
      }

      setCreateForm({ title: "", description: "", imagePath: "", eventDate: "" });
      await refreshList();
      
      setModalTitle("¡Creado con Éxito!");
      setModalMessage("El elemento de la historia ha sido creado correctamente.");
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

  async function updateItem(item: StoryRow) {
    setLoading(true);

    try {
      const response = await fetch(`/api/admin/story/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: item.title,
          description: item.description,
          imagePath: item.imagePath,
          eventDate: normalizeDate(item.eventDate) || null,
        }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        const errKey = payload.error ?? "GENERIC_ERROR";
        const errDetail = ERROR_MAPPING[errKey] ?? {
          title: "Error al Actualizar",
          message: payload.error ?? "No se pudo actualizar el elemento de historia.",
        };
        setModalTitle(errDetail.title);
        setModalMessage(errDetail.message);
        setModalType("error");
        setModalOpen(true);
        return;
      }

      await refreshList();
      setModalTitle("¡Actualizado con Éxito!");
      setModalMessage("El elemento de la historia ha sido actualizado correctamente.");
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

  async function removeItem(id: string) {
    setLoading(true);

    try {
      const response = await fetch(`/api/admin/story/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        setModalTitle("Error al Eliminar");
        setModalMessage("No se pudo eliminar el elemento de historia.");
        setModalType("error");
        setModalOpen(true);
        return;
      }

      await refreshList();
      setModalTitle("¡Eliminado con Éxito!");
      setModalMessage("El elemento de la historia ha sido eliminado correctamente.");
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
      <h2 className="font-display text-3xl text-[#304233]">Historia de los novios</h2>

      <div className="mt-5 rounded-2xl bg-white/85 p-4 soft-ring">
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={createForm.title}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, title: e.target.value }))}
            className="rounded-xl border border-[#7d9b76]/20 px-3 py-2 text-sm"
            placeholder="Titulo"
          />
          <input
            type="date"
            value={createForm.eventDate}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, eventDate: e.target.value }))}
            className="rounded-xl border border-[#7d9b76]/20 px-3 py-2 text-sm"
          />
        </div>
        <textarea
          value={createForm.description}
          onChange={(e) => setCreateForm((prev) => ({ ...prev, description: e.target.value }))}
          className="mt-3 min-h-20 w-full rounded-xl border border-[#7d9b76]/20 px-3 py-2 text-sm"
          placeholder="Descripcion"
        />
        <div className="mt-3">
          <ImageUploadField
            label="Imagen"
            folder="story"
            value={createForm.imagePath}
            onChange={(value) => setCreateForm((prev) => ({ ...prev, imagePath: value }))}
            placeholder="https://..."
          />
        </div>
        <button
          type="button"
          onClick={createItem}
          disabled={loading}
          className="mt-3 rounded-full bg-[#7d9b76] px-4 py-2 text-sm font-semibold text-white transition-all active:scale-[0.98]"
        >
          Crear elemento
        </button>
      </div>

      <div className="mt-5 space-y-3">
        {items.map((item) => (
          <article key={item.id} className="rounded-2xl bg-white/85 p-4 soft-ring">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={item.title}
                onChange={(e) =>
                  setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, title: e.target.value } : x)))
                }
                className="rounded-xl border border-[#7d9b76]/20 px-3 py-2 text-sm"
              />
              <input
                type="date"
                value={normalizeDate(item.eventDate)}
                onChange={(e) =>
                  setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, eventDate: e.target.value } : x)))
                }
                className="rounded-xl border border-[#7d9b76]/20 px-3 py-2 text-sm"
              />
            </div>
            <textarea
              value={item.description}
              onChange={(e) =>
                setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, description: e.target.value } : x)))
              }
              className="mt-3 min-h-20 w-full rounded-xl border border-[#7d9b76]/20 px-3 py-2 text-sm"
            />
            <div className="mt-3">
              <ImageUploadField
                label="Imagen"
                folder="story"
                value={item.imagePath ?? ""}
                onChange={(value) =>
                  setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, imagePath: value } : x)))
                }
                placeholder="https://..."
              />
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => updateItem(item)}
                className="rounded-full bg-[#7d9b76] px-3 py-1 text-xs font-semibold text-white transition-all active:scale-[0.98]"
              >
                Guardar
              </button>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors"
              >
                Eliminar
              </button>
            </div>
          </article>
        ))}

        {items.length === 0 ? (
          <p className="rounded-xl bg-white/70 px-4 py-3 text-sm text-[#4f6051]">Aun no hay historia configurada.</p>
        ) : null}
      </div>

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
