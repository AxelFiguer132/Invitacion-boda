"use client";

import { useState } from "react";
import { StatusModal } from "@/components/admin/status-modal";
import { AudioUploadField } from "@/components/admin/audio-upload-field";
import { ImageUploadField } from "@/components/admin/image-upload-field";

const THEMES = [
  {
    id: "default",
    name: "Bosque (Verde)",
    colors: { sage: "#a8bba3", eucalyptus: "#7d9b76" },
  },
  {
    id: "rose",
    name: "Rosa (Romántico)",
    colors: { sage: "#c9a09a", eucalyptus: "#b07070" },
  },
  {
    id: "lavender",
    name: "Lavanda (Lila)",
    colors: { sage: "#b5abc8", eucalyptus: "#8b7bb5" },
  },
  {
    id: "sand",
    name: "Arena (Dorado)",
    colors: { sage: "#d4be9a", eucalyptus: "#b8976a" },
  },
];

type EventConfigDto = {
  id: string;
  coupleNames: string;
  weddingDatetime: string;
  rsvpDeadline: string;
  phrase: string;
  welcomeMessage: string;
  contactWhatsapp: string;
  mainVideoUrl: string;
  showMusic: boolean;
  musicUrl: string;
  theme: string;
  heroImagePath: string;
};

const ERROR_MAPPING: Record<string, { title: string; message: string }> = {
  COUPLE_NAMES_REQUIRED: {
    title: "Nombre Requerido",
    message: "El nombre de los novios debe tener al menos 3 caracteres.",
  },
  INVALID_WEDDING_DATE: {
    title: "Fecha de Boda Inválida",
    message: "La fecha de la boda ingresada no es válida.",
  },
  INVALID_RSVP_DEADLINE: {
    title: "Fecha RSVP Inválida",
    message: "La fecha límite de confirmación (RSVP) ingresada no es válida.",
  },
  RSVP_DEADLINE_MUST_BE_BEFORE_WEDDING: {
    title: "Conflicto de Fechas",
    message: "La fecha límite de confirmación (RSVP) debe ser estrictamente anterior a la fecha de la boda. Los invitados deben confirmar antes del gran día.",
  },
  PHRASE_REQUIRED: {
    title: "Frase Principal Requerida",
    message: "La frase principal es obligatoria y debe tener al menos 3 caracteres.",
  },
  WELCOME_MESSAGE_REQUIRED: {
    title: "Mensaje Requerido",
    message: "El mensaje de bienvenida es obligatorio y debe tener al menos 8 caracteres.",
  },
  INVALID_WHATSAPP: {
    title: "WhatsApp Inválido",
    message: "El número de WhatsApp no es válido. Incluye el código de país (ej. +521234567890) y debe tener entre 10 y 15 dígitos.",
  },
};

function toInputDateTime(value: string) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

export function EventConfigForm({ initialData }: { initialData: EventConfigDto | null }) {
  const [form, setForm] = useState<EventConfigDto>(() => ({
    id: initialData?.id ?? "",
    coupleNames: initialData?.coupleNames ?? "",
    weddingDatetime: toInputDateTime(initialData?.weddingDatetime ?? ""),
    rsvpDeadline: toInputDateTime(initialData?.rsvpDeadline ?? ""),
    phrase: initialData?.phrase ?? "",
    welcomeMessage: initialData?.welcomeMessage ?? "",
    contactWhatsapp: initialData?.contactWhatsapp ?? "",
    mainVideoUrl: initialData?.mainVideoUrl ?? "",
    showMusic: initialData?.showMusic ?? false,
    musicUrl: initialData?.musicUrl ?? "",
    theme: initialData?.theme ?? "default",
    heroImagePath: initialData?.heroImagePath ?? "",
  }));

  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"success" | "error">("success");
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  function setField<K extends keyof EventConfigDto>(key: K, value: EventConfigDto[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit() {
    setLoading(true);

    try {
      const response = await fetch("/api/admin/event", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coupleNames: form.coupleNames,
          weddingDatetime: form.weddingDatetime,
          rsvpDeadline: form.rsvpDeadline,
          phrase: form.phrase,
          welcomeMessage: form.welcomeMessage,
          contactWhatsapp: form.contactWhatsapp,
          mainVideoUrl: form.mainVideoUrl,
          showMusic: form.showMusic,
          musicUrl: form.musicUrl,
          theme: form.theme,
          heroImagePath: form.heroImagePath,
        }),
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
      setModalMessage("La configuración del evento se ha guardado correctamente.");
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

  const themeClass = form.theme && form.theme !== "default" ? `theme-${form.theme}` : "";

  return (
    <section className={`rounded-[2rem] section-shell px-5 py-6 transition-all duration-500 ${themeClass}`}>
      <h2 className="font-display text-3xl text-[#304233]">Configuracion general</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-[#304233]">
          <span className="mb-1 block font-medium">Nombre de los novios</span>
          <input
            value={form.coupleNames}
            onChange={(e) => setField("coupleNames", e.target.value)}
            className="w-full rounded-xl border border-[#7d9b76]/20 bg-white px-3 py-2"
            placeholder="Axel & Axel"
          />
        </label>

        <label className="text-sm text-[#304233]">
          <span className="mb-1 block font-medium">WhatsApp de contacto</span>
          <input
            value={form.contactWhatsapp}
            onChange={(e) => setField("contactWhatsapp", e.target.value)}
            className="w-full rounded-xl border border-[#7d9b76]/20 bg-white px-3 py-2"
            placeholder="+524400000000"
          />
        </label>

        <label className="text-sm text-[#304233]">
          <span className="mb-1 block font-medium">Fecha de boda</span>
          <input
            type="datetime-local"
            value={form.weddingDatetime}
            onChange={(e) => setField("weddingDatetime", e.target.value)}
            className="w-full rounded-xl border border-[#7d9b76]/20 bg-white px-3 py-2"
          />
        </label>

        <label className="text-sm text-[#304233]">
          <span className="mb-1 block font-medium">Fecha limite RSVP</span>
          <input
            type="datetime-local"
            value={form.rsvpDeadline}
            onChange={(e) => setField("rsvpDeadline", e.target.value)}
            className="w-full rounded-xl border border-[#7d9b76]/20 bg-white px-3 py-2"
          />
        </label>
      </div>

      <div className="mt-4 grid gap-4">
        <label className="text-sm text-[#304233]">
          <span className="mb-1 block font-medium">Frase principal</span>
          <input
            value={form.phrase}
            onChange={(e) => setField("phrase", e.target.value)}
            className="w-full rounded-xl border border-[#7d9b76]/20 bg-white px-3 py-2"
            placeholder="Nos encantaria compartir este momento..."
          />
        </label>

        <label className="text-sm text-[#304233]">
          <span className="mb-1 block font-medium">URL del Video de Bienvenida (YouTube/Vimeo)</span>
          <input
            value={form.mainVideoUrl}
            onChange={(e) => setField("mainVideoUrl", e.target.value)}
            className="w-full rounded-xl border border-[#7d9b76]/20 bg-white px-3 py-2"
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </label>

        <ImageUploadField
          label="Foto de portada principal (Novios)"
          folder="hero"
          value={form.heroImagePath}
          onChange={(value) => setField("heroImagePath", value)}
          placeholder="/hero/default.jpg"
        />

        <label className="text-sm text-[#304233]">
          <span className="mb-1 block font-medium">Mensaje de bienvenida</span>
          <textarea
            value={form.welcomeMessage}
            onChange={(e) => setField("welcomeMessage", e.target.value)}
            className="min-h-28 w-full rounded-xl border border-[#7d9b76]/20 bg-white px-3 py-2"
            placeholder="Mensaje de bienvenida para los invitados"
          />
        </label>
      </div>

      <div className="mt-6 border-t border-[#7d9b76]/10 pt-6">
        <h3 className="font-display text-2xl text-[#304233] mb-4">Música de fondo</h3>
        <div className="space-y-4">
          <label className="flex items-center gap-3 cursor-pointer text-sm text-[#304233] select-none">
            <input
              type="checkbox"
              checked={form.showMusic}
              onChange={(e) => setField("showMusic", e.target.checked)}
              className="h-5 w-5 rounded border-[#7d9b76]/20 text-[#7d9b76] focus:ring-[#7d9b76]"
            />
            <span className="font-medium">Habilitar música de fondo en la invitación</span>
          </label>

          {form.showMusic && (
            <div className="mt-2 transition-all duration-300">
              <AudioUploadField
                label="Archivo de música (MP3 o URL directa)"
                folder="music"
                value={form.musicUrl}
                onChange={(value) => setField("musicUrl", value)}
                placeholder="https://ejemplo.com/cancion.mp3"
              />
              <p className="text-xs text-[#60775c] mt-1">
                Sube tu canción favorita en formato MP3 o introduce un enlace directo a un archivo de audio (.mp3).
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 border-t border-[#7d9b76]/10 pt-6">
        <span className="mb-3 block text-sm font-medium text-[#304233]">Paleta de Colores de la Invitación</span>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setField("theme", t.id)}
              className={`flex flex-col items-center gap-2 p-3 rounded-2xl border bg-white/50 transition-all hover:bg-white active:scale-[0.98] cursor-pointer select-none ${
                form.theme === t.id
                  ? "border-[2.5px] border-[#7d9b76] shadow-sm font-semibold"
                  : "border-[#7d9b76]/15 hover:border-[#7d9b76]/30"
              }`}
              style={form.theme === t.id ? { borderColor: "var(--eucalyptus)", borderWidth: "2.5px" } : {}}
            >
              <div
                className="h-10 w-10 rounded-full shadow-inner border border-white/50"
                style={{
                  background: `linear-gradient(135deg, ${t.colors.sage} 0%, ${t.colors.eucalyptus} 100%)`,
                }}
              />
              <span className="text-xs text-[#304233]">{t.name}</span>
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading}
        style={{ backgroundColor: "var(--eucalyptus)" }}
        className="mt-6 rounded-full bg-[#7d9b76] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60 transition-all active:scale-[0.98] shadow-md cursor-pointer"
      >
        {loading ? "Guardando..." : "Guardar configuracion"}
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
