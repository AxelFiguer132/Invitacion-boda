"use client";

import { useState } from "react";
import { StatusModal } from "@/components/admin/status-modal";

type ScheduleRow = {
  id: string;
  orderIndex: number;
  title: string;
  description: string | null;
  eventTime: string | Date;
};

type ScheduleForm = {
  title: string;
  description: string;
  eventTime: string;
};

const ERROR_MAPPING: Record<string, { title: string; message: string }> = {
  SCHEDULE_TITLE_REQUIRED: {
    title: "Título Requerido",
    message: "El título de la actividad es obligatorio y debe tener al menos 3 caracteres.",
  },
  SCHEDULE_TIME_INVALID: {
    title: "Hora Inválida",
    message: "La hora de la actividad no es válida. Usa formato de 24 horas.",
  },
  SCHEDULE_ORDER_INVALID: {
    title: "Orden Inválido",
    message: "El número de orden debe ser un entero positivo mayor o igual a 1.",
  },
};

function normalizeTime(value: string | Date) {
  if (typeof value === "string") {
    if (/^\d{2}:\d{2}/.test(value)) {
      return value.slice(0, 5);
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return "";
    }

    return parsed.toISOString().slice(11, 16);
  }

  return value.toISOString().slice(11, 16);
}

export function AgendaManager({ initialData }: { initialData: ScheduleRow[] }) {
  const [items, setItems] = useState<ScheduleRow[]>(initialData);
  const [createForm, setCreateForm] = useState<ScheduleForm>({
    title: "",
    description: "",
    eventTime: "",
  });
  
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"success" | "error">("success");
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  async function refreshList() {
    const response = await fetch("/api/admin/agenda");
    const payload = (await response.json()) as { data: ScheduleRow[] };
    setItems(payload.data ?? []);
  }

  async function createItem() {
    setLoading(true);

    try {
      const response = await fetch("/api/admin/agenda", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        const errKey = payload.error ?? "GENERIC_ERROR";
        const errDetail = ERROR_MAPPING[errKey] ?? {
          title: "Error de Validación",
          message: payload.error ?? "No se pudo crear la actividad.",
        };
        setModalTitle(errDetail.title);
        setModalMessage(errDetail.message);
        setModalType("error");
        setModalOpen(true);
        return;
      }

      setCreateForm({ title: "", description: "", eventTime: "" });
      await refreshList();
      
      setModalTitle("¡Creado con Éxito!");
      setModalMessage("La actividad de la agenda ha sido creada correctamente.");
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

  async function updateItem(item: ScheduleRow) {
    setLoading(true);

    try {
      const response = await fetch(`/api/admin/agenda/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: item.title,
          description: item.description,
          eventTime: normalizeTime(item.eventTime),
          orderIndex: item.orderIndex,
        }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        const errKey = payload.error ?? "GENERIC_ERROR";
        const errDetail = ERROR_MAPPING[errKey] ?? {
          title: "Error al Actualizar",
          message: payload.error ?? "No se pudo actualizar la actividad.",
        };
        setModalTitle(errDetail.title);
        setModalMessage(errDetail.message);
        setModalType("error");
        setModalOpen(true);
        return;
      }

      await refreshList();
      setModalTitle("¡Actualizado con Éxito!");
      setModalMessage("La actividad ha sido actualizada correctamente.");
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
      const response = await fetch(`/api/admin/agenda/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        setModalTitle("Error al Eliminar");
        setModalMessage("No se pudo eliminar la actividad.");
        setModalType("error");
        setModalOpen(true);
        return;
      }

      await refreshList();
      setModalTitle("¡Eliminado con Éxito!");
      setModalMessage("La actividad ha sido eliminada de la agenda.");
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
      <h2 className="font-display text-3xl text-[#304233]">Agenda del evento</h2>

      <div className="mt-5 rounded-2xl bg-white/85 p-4 soft-ring">
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={createForm.title}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, title: e.target.value }))}
            className="rounded-xl border border-[#7d9b76]/20 px-3 py-2 text-sm"
            placeholder="Titulo"
          />
          <input
            type="time"
            value={createForm.eventTime}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, eventTime: e.target.value }))}
            className="rounded-xl border border-[#7d9b76]/20 px-3 py-2 text-sm"
          />
        </div>
        <textarea
          value={createForm.description}
          onChange={(e) => setCreateForm((prev) => ({ ...prev, description: e.target.value }))}
          className="mt-3 min-h-20 w-full rounded-xl border border-[#7d9b76]/20 px-3 py-2 text-sm"
          placeholder="Descripcion"
        />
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
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                value={item.orderIndex}
                type="number"
                min={1}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((x) => (x.id === item.id ? { ...x, orderIndex: Number(e.target.value) } : x)),
                  )
                }
                className="rounded-xl border border-[#7d9b76]/20 px-3 py-2 text-sm"
              />
              <input
                value={item.title}
                onChange={(e) =>
                  setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, title: e.target.value } : x)))
                }
                className="rounded-xl border border-[#7d9b76]/20 px-3 py-2 text-sm"
              />
              <input
                type="time"
                value={normalizeTime(item.eventTime)}
                onChange={(e) =>
                  setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, eventTime: e.target.value } : x)))
                }
                className="rounded-xl border border-[#7d9b76]/20 px-3 py-2 text-sm"
              />
            </div>
            <textarea
              value={item.description ?? ""}
              onChange={(e) =>
                setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, description: e.target.value } : x)))
              }
              className="mt-3 min-h-20 w-full rounded-xl border border-[#7d9b76]/20 px-3 py-2 text-sm"
            />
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
          <p className="rounded-xl bg-white/70 px-4 py-3 text-sm text-[#4f6051]">Aun no hay agenda configurada.</p>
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
