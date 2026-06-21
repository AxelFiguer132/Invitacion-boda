"use client";

import { InvitationStatusEnum } from "@prisma/client";
import { useMemo, useState } from "react";
import { StatusModal } from "@/components/admin/status-modal";

type InvitationRow = {
  id: string;
  visibleName: string;
  maxGuests: number;
  inviteCode: string;
  status: InvitationStatusEnum;
  openedAt: string | Date | null;
  confirmedAt: string | Date | null;
  confirmedCount: number;
  attendees: string[];
  inviteUrl: string;
};

const statusOptions = [
  "draft",
  "sent",
  "opened",
  "confirmed",
  "expired",
  "disabled",
] as const;

const STATUS_LABELS: Record<InvitationStatusEnum, string> = {
  draft: "Borrador",
  sent: "Enviado",
  opened: "Leído (Abierto)",
  confirmed: "Confirmado",
  expired: "Expirado",
  disabled: "Desactivada",
};

// SVG Icons for actions
const SaveIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
  </svg>
);

const CopyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.524 3h-3.048c-.961 0-1.785.64-2.14 1.537m9.282 0a2.25 2.25 0 011.602 1.602m-10.884 0A2.25 2.25 0 003 6.112v11.776A2.25 2.25 0 005.281 20h11.438A2.25 2.25 0 0019 17.776V6.112A2.25 2.25 0 0016.719 3.888m-1.282 0a2.25 2.25 0 00-2.25 2.25v1.31M15.666 3.888V5.37a2.25 2.25 0 01-2.25 2.25h-3.048a2.25 2.25 0 01-2.25-2.25V3.888m0 0V5.37m0-1.482A2.25 2.25 0 0110.476 3h3.048" />
  </svg>
);

const OpenLinkIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
  </svg>
);

const PreviewIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const DeleteIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
  </svg>
);

// Tooltip wrapper for icon action buttons
function ActionButton({
  onClick,
  tooltip,
  children,
  className = "",
  disabled = false,
}: {
  onClick: () => void;
  tooltip: string;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <div className="group relative inline-block">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`flex h-8 w-8 items-center justify-center rounded-full transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
      >
        {children}
      </button>
      <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 rounded-lg bg-[#304233] px-2 py-1.5 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 shadow-md whitespace-nowrap">
        {tooltip}
      </span>
    </div>
  );
}

// Tooltip wrapper for anchor links
function ActionLink({
  href,
  tooltip,
  children,
  className = "",
}: {
  href: string;
  tooltip: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="group relative inline-block">
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={`flex h-8 w-8 items-center justify-center rounded-full transition-all hover:scale-105 active:scale-95 ${className}`}
      >
        {children}
      </a>
      <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 rounded-lg bg-[#304233] px-2 py-1.5 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 shadow-md whitespace-nowrap">
        {tooltip}
      </span>
    </div>
  );
}

const ERROR_MAPPING: Record<string, { title: string; message: string }> = {
  VISIBLE_NAME_REQUIRED: {
    title: "Nombre Visible Requerido",
    message: "El nombre visible en la invitación es requerido y debe tener al menos 2 caracteres.",
  },
  INVALID_MAX_GUESTS: {
    title: "Número de Pases Inválido",
    message: "El número máximo de invitados debe ser un entero entre 1 y 15 pases.",
  },
  INVALID_STATUS: {
    title: "Estado Inválido",
    message: "El estado de la invitación seleccionado no es válido.",
  },
};

function formatDate(value: string | Date | null) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

export function InvitationsManager({ initialData }: { initialData: InvitationRow[] }) {
  const [items, setItems] = useState<InvitationRow[]>(initialData);
  const [loading, setLoading] = useState(false);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"success" | "error">("success");
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  const [createForm, setCreateForm] = useState({
    visibleName: "",
    maxGuests: 1,
    status: "draft",
  });

  const sortedItems = useMemo(
    () => [...items].sort((a, b) => new Date(b.openedAt ?? 0).getTime() - new Date(a.openedAt ?? 0).getTime()),
    [items],
  );

  async function refreshList() {
    const response = await fetch("/api/admin/invitations");
    const payload = (await response.json()) as { data: InvitationRow[] };
    setItems(payload.data ?? []);
  }

  async function createInvitation() {
    setLoading(true);

    try {
      const response = await fetch("/api/admin/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        const errKey = payload.error ?? "GENERIC_ERROR";
        const errDetail = ERROR_MAPPING[errKey] ?? {
          title: "Error de Validación",
          message: payload.error ?? "No se pudo crear la invitación.",
        };
        setModalTitle(errDetail.title);
        setModalMessage(errDetail.message);
        setModalType("error");
        setModalOpen(true);
        return;
      }

      await refreshList();
      setCreateForm({ visibleName: "", maxGuests: 1, status: "draft" });
      
      setModalTitle("¡Creada con Éxito!");
      setModalMessage("La invitación ha sido creada correctamente.");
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

  async function updateRow(row: InvitationRow) {
    setLoading(true);

    try {
      const response = await fetch(`/api/admin/invitations/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visibleName: row.visibleName,
          maxGuests: row.maxGuests,
          status: row.status,
        }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        const errKey = payload.error ?? "GENERIC_ERROR";
        const errDetail = ERROR_MAPPING[errKey] ?? {
          title: "Error al Actualizar",
          message: payload.error ?? "No se pudo actualizar la invitación.",
        };
        setModalTitle(errDetail.title);
        setModalMessage(errDetail.message);
        setModalType("error");
        setModalOpen(true);
        return;
      }

      await refreshList();
      
      setModalTitle("¡Actualizado!");
      setModalMessage("La invitación se ha actualizado correctamente.");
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

  async function removeInvitation(id: string) {
    if (!confirm("¿Estás seguro de que deseas eliminar esta invitación permanentemente?")) {
      return;
    }
    setLoading(true);

    try {
      const response = await fetch(`/api/admin/invitations/${id}`, {
        method: "DELETE",
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setModalTitle("Error al Eliminar");
        setModalMessage(payload.error ?? "No se pudo eliminar la invitación.");
        setModalType("error");
        setModalOpen(true);
        return;
      }

      await refreshList();
      setModalTitle("¡Eliminado!");
      setModalMessage("La invitación ha sido eliminada correctamente.");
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

  function copyInviteLink(row: InvitationRow) {
    const url = `${window.location.origin}${row.inviteUrl}`;
    navigator.clipboard.writeText(url);
    
    setModalTitle("¡Copiado!");
    setModalMessage("El enlace de invitación se ha copiado al portapapeles correctamente.");
    setModalType("success");
    setModalOpen(true);
  }

  function exportToCsv() {
    const headers = [
      "Invitacion/Familia",
      "Codigo de Invitacion",
      "Pases Totales",
      "Asistentes Confirmados",
      "Estado",
      "Fecha Apertura",
      "Fecha Confirmacion",
      "Nombres de Confirmados"
    ];
    
    const rows = items.map(item => [
      item.visibleName,
      item.inviteCode,
      item.maxGuests,
      item.confirmedCount,
      STATUS_LABELS[item.status] || item.status,
      item.openedAt ? new Date(item.openedAt).toLocaleString("es-MX") : "No abierto",
      item.confirmedAt ? new Date(item.confirmedAt).toLocaleString("es-MX") : "No confirmado",
      item.attendees.join(" ; ")
    ]);
    
    // Add UTF-8 BOM so Excel opens accents correctly
    const csvContent = "\uFEFF" + [
      headers.join(","),
      ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `lista_invitados_boda_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <section className="rounded-[2rem] section-shell px-5 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="font-display text-3xl text-[#304233]">Gestion de invitaciones</h2>
        <button
          type="button"
          onClick={exportToCsv}
          className="inline-flex items-center gap-2 rounded-full border-2 border-[#7d9b76] bg-transparent hover:bg-[#7d9b76] hover:text-white text-[#7d9b76] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all active:scale-[0.98] cursor-pointer"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.8}
            stroke="currentColor"
            className="w-4.5 h-4.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
            />
          </svg>
          Exportar Lista (CSV)
        </button>
      </div>

      <div className="mt-5 rounded-2xl bg-white/85 p-5 soft-ring">
        <h3 className="text-xs uppercase tracking-[0.12em] text-[#60775c] font-bold mb-4">Nueva Invitación</h3>
        <div className="grid gap-4 sm:grid-cols-4 items-end">
          <label className="flex flex-col gap-1 text-xs font-semibold text-[#304233]">
            <span>Nombre de la Familia / Invitado</span>
            <input
              value={createForm.visibleName}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, visibleName: e.target.value }))}
              className="rounded-xl border border-[#7d9b76]/25 bg-white px-3 py-2 text-sm font-normal text-[#304233] focus:outline-none focus:ring-1 focus:ring-[#7d9b76]"
              placeholder="Ej. Familia Pérez o Juan Pérez"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-[#304233]">
            <span>Pases Disponibles</span>
            <input
              type="number"
              min={1}
              max={15}
              value={createForm.maxGuests}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, maxGuests: Number(e.target.value) }))}
              className="rounded-xl border border-[#7d9b76]/25 bg-white px-3 py-2 text-sm font-normal text-[#304233] focus:outline-none focus:ring-1 focus:ring-[#7d9b76]"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-[#304233]">
            <span>Estado Inicial</span>
            <select
              value={createForm.status}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, status: e.target.value as InvitationRow["status"] }))}
              className="rounded-xl border border-[#7d9b76]/25 bg-white px-3 py-2 text-sm font-normal text-[#304233] focus:outline-none focus:ring-1 focus:ring-[#7d9b76]"
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={createInvitation}
            disabled={loading}
            className="w-full rounded-full bg-[#7d9b76] px-4 py-2 text-sm font-semibold text-white transition-all active:scale-[0.98] hover:bg-[#6c8766] disabled:opacity-50"
          >
            Crear Invitación
          </button>
        </div>
      </div>

      {sortedItems.length === 0 ? (
        <div className="mt-6 rounded-xl bg-white/70 px-4 py-4 text-sm text-[#4f6051]">
          No hay invitaciones registradas.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full rounded-2xl bg-white/85 soft-ring">
            <thead>
              <tr className="text-left text-xs uppercase tracking-[0.1em] text-[#60775c]">
                <th className="px-4 py-3">Invitado</th>
                <th className="px-4 py-3 text-center">Pases</th>
                <th className="px-4 py-3">Confirmados</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Apertura</th>
                <th className="px-4 py-3">Confirmación</th>
                <th className="px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {sortedItems.map((row) => (
                <tr key={row.id} className="border-t border-[#7d9b76]/10 align-middle text-sm text-[#304233]">
                  <td className="px-4 py-3">
                    <input
                      value={row.visibleName}
                      onChange={(e) => {
                        setItems((prev) =>
                          prev.map((item) =>
                            item.id === row.id ? { ...item, visibleName: e.target.value } : item,
                          ),
                        );
                      }}
                      className="w-full bg-transparent border-0 hover:bg-[#7d9b76]/5 focus:bg-white focus:ring-1 focus:ring-[#7d9b76] rounded px-2 py-1 transition-all text-sm font-medium text-[#304233] focus:outline-none"
                    />
                    <p className="mt-0.5 px-2 text-xs text-[#60775c]/70 font-mono tracking-wider">{row.inviteCode}</p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="number"
                      min={1}
                      max={15}
                      value={row.maxGuests}
                      onChange={(e) => {
                        setItems((prev) =>
                          prev.map((item) =>
                            item.id === row.id ? { ...item, maxGuests: Number(e.target.value) } : item,
                          ),
                        );
                      }}
                      className="w-16 bg-transparent border-0 hover:bg-[#7d9b76]/5 focus:bg-white focus:ring-1 focus:ring-[#7d9b76] rounded px-2 py-1 transition-all text-sm text-center font-medium text-[#304233] focus:outline-none"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="group relative inline-block cursor-help">
                      <span className="font-semibold text-[#304233]">
                        {row.confirmedCount} <span className="text-[#60775c] font-normal">de {row.maxGuests}</span>
                      </span>
                      <span className="pointer-events-none absolute left-1/2 bottom-full z-20 mb-2 -translate-x-1/2 rounded-lg bg-[#304233] px-3 py-1.5 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 shadow-lg whitespace-nowrap">
                        {row.attendees.length > 0 ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="font-semibold border-b border-white/20 pb-0.5 mb-0.5">Asistentes Confirmados:</span>
                            {row.attendees.map((name, idx) => (
                              <span key={idx}>• {name}</span>
                            ))}
                          </div>
                        ) : (
                          "Sin asistentes confirmados aún"
                        )}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={row.status}
                      onChange={(e) => {
                        setItems((prev) =>
                          prev.map((item) =>
                            item.id === row.id ? { ...item, status: e.target.value as InvitationRow["status"] } : item,
                          ),
                        );
                      }}
                      className="bg-transparent border-0 hover:bg-[#7d9b76]/5 focus:bg-white focus:ring-1 focus:ring-[#7d9b76] rounded px-1.5 py-1 transition-all text-sm font-medium text-[#304233] focus:outline-none"
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#60775c]">{formatDate(row.openedAt)}</td>
                  <td className="px-4 py-3 text-xs text-[#60775c]">{formatDate(row.confirmedAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <ActionButton
                        onClick={() => updateRow(row)}
                        tooltip="Guardar cambios"
                        disabled={loading}
                        className="bg-[#7d9b76]/10 text-[#304233] hover:bg-[#7d9b76] hover:text-white"
                      >
                        <SaveIcon />
                      </ActionButton>

                      <ActionButton
                        onClick={() => copyInviteLink(row)}
                        tooltip="Copiar enlace"
                        className="bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white"
                      >
                        <CopyIcon />
                      </ActionButton>

                      <ActionLink
                        href={row.inviteUrl}
                        tooltip="Ver invitación"
                        className="bg-amber-50 text-amber-700 hover:bg-amber-600 hover:text-white"
                      >
                        <OpenLinkIcon />
                      </ActionLink>

                      <ActionLink
                        href={`${row.inviteUrl}?preview=1`}
                        tooltip="Vista previa (Invitado)"
                        className="bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white"
                      >
                        <PreviewIcon />
                      </ActionLink>

                      <ActionButton
                        onClick={() => removeInvitation(row.id)}
                        tooltip="Eliminar invitación"
                        disabled={loading}
                        className="bg-red-50 text-red-700 hover:bg-red-600 hover:text-white"
                      >
                        <DeleteIcon />
                      </ActionButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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
