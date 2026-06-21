"use client";

import { useMemo, useState } from "react";

type RsvpFormProps = {
  inviteCode: string;
  preview: boolean;
  maxGuests: number;
  deadlineText: string;
  locked: boolean;
  initialGuestNames: string[];
};

export function RsvpForm({
  inviteCode,
  preview,
  maxGuests,
  deadlineText,
  locked,
  initialGuestNames,
}: RsvpFormProps) {
  const initialCount = Math.min(initialGuestNames.length || 1, maxGuests);
  const [guestCount, setGuestCount] = useState(initialCount);
  const [guestNames, setGuestNames] = useState<string[]>(() => {
    const filled = initialGuestNames.slice(0, maxGuests);

    if (filled.length >= initialCount) {
      return filled;
    }

    return [...filled, ...new Array(initialCount - filled.length).fill("")];
  });
  const [errors, setErrors] = useState<boolean[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const visibleNames = useMemo(
    () => guestNames.slice(0, guestCount),
    [guestNames, guestCount],
  );

  function updateGuestCount(next: number) {
    const safe = Math.max(1, Math.min(next, maxGuests));
    setGuestCount(safe);
    setErrors([]);
    setStatusMessage(null);

    setGuestNames((prev) => {
      if (prev.length >= safe) {
        return prev;
      }

      return [...prev, ...new Array(safe - prev.length).fill("")];
    });
  }

  function updateName(index: number, value: string) {
    setGuestNames((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });

    setErrors((prev) => {
      const next = [...prev];
      if (value.trim().length >= 3) {
        next[index] = false;
      }
      return next;
    });
  }

  async function submitRsvp() {
    if (locked) {
      return;
    }

    // Validation
    const nextErrors = new Array(guestCount).fill(false);
    let hasError = false;

    for (let i = 0; i < guestCount; i += 1) {
      const val = (guestNames[i] ?? "").trim();
      if (val.length < 3) {
        nextErrors[i] = true;
        hasError = true;
      }
    }

    if (hasError) {
      setErrors(nextErrors);
      setStatusMessage("Por favor ingresa los nombres completos de todos los asistentes (mínimo 3 caracteres).");
      return;
    }

    setSubmitting(true);
    setStatusMessage(null);

    try {
      const guestNamesToSave = visibleNames.map((name) => name.trim());

      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inviteCode,
          guestNames: guestNamesToSave,
          preview,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        status?: string;
        guestCount?: number;
      };

      if (!response.ok || !payload.ok) {
        setStatusMessage(
          payload.error
            ? `No se pudo guardar tu RSVP: ${payload.error}`
            : "No se pudo guardar tu RSVP. Intenta nuevamente.",
        );
        return;
      }

      setStatusMessage(
        preview
          ? "Vista previa enviada correctamente (sin guardar cambios)."
          : "Tu confirmación fue guardada correctamente.",
      );
      setShowModal(true);
    } catch {
      setStatusMessage("No se pudo conectar con el servidor. Intenta nuevamente.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="mt-5 rounded-[1.75rem] bg-white/60 p-4 border border-[var(--glass-border)] shadow-sm">
        <div className="mt-2 grid grid-cols-3 gap-3 text-center">
          {Array.from({ length: maxGuests }, (_, index) => {
            const value = index + 1;
            const active = value === guestCount;

            return (
              <button
                key={value}
                type="button"
                onClick={() => updateGuestCount(value)}
                disabled={locked}
                className={
                  active
                    ? "h-12 rounded-2xl border text-base font-semibold text-[var(--foreground)] active-rsvp-btn"
                    : "h-12 rounded-2xl border border-[var(--glass-border)] bg-transparent text-base font-semibold text-[var(--foreground)] opacity-70 transition-transform active:scale-[0.98] cursor-pointer"
                }
              >
                {value}
              </button>
            );
          })}
        </div>

        <div className="mt-4 space-y-2">
          {Array.from({ length: guestCount }, (_, index) => {
            const isError = !!errors[index];
            return (
              <div key={index} className="flex flex-col gap-1 py-2.5 border-b border-[var(--glass-border)] last:border-0">
                <input
                  value={guestNames[index] ?? ""}
                  onChange={(event) => updateName(index, event.target.value)}
                  disabled={locked}
                  placeholder={`Nombre completo del asistente ${index + 1}`}
                  className={`w-full rounded-xl border px-4 py-3 text-sm text-[var(--foreground)] outline-none transition-all ${
                    isError
                      ? "border-red-400 focus:border-red-500 bg-red-50/20 placeholder-red-400"
                      : "border-[var(--glass-border)] bg-white/70 focus:border-[var(--eucalyptus)]"
                  }`}
                />
                {isError && (
                  <span className="text-[0.7rem] text-red-500 font-semibold px-2">
                    El nombre es obligatorio y debe tener al menos 3 caracteres.
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-5 rounded-[1.25rem] bg-white/40 border border-[var(--glass-border)] px-4 py-3.5 text-xs leading-relaxed text-[var(--foreground)] opacity-85">
          Confirma tu asistencia antes del {deadlineText}. Después de esa fecha ya no será posible modificarla.
        </div>

        {statusMessage ? (
          <p className={`mt-4 text-sm font-semibold ${errors.some(Boolean) ? "text-red-600" : "text-[var(--eucalyptus)]"}`}>
            {statusMessage}
          </p>
        ) : null}

        <button
          type="button"
          onClick={submitRsvp}
          disabled={locked || submitting}
          style={{
            backgroundColor: "var(--eucalyptus)",
            height: "52px",
            minHeight: "52px",
            fontSize: "0.72rem",
            letterSpacing: "0.28em",
          }}
          className="mt-4 flex w-full items-center justify-center rounded-full text-sm font-medium text-white transition-all uppercase tracking-widest active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shadow-md"
        >
          {locked ? "RSVP cerrado" : submitting ? "Guardando..." : "Confirmar asistencia"}
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-sm p-6 overflow-hidden rounded-[2rem] border border-[var(--glass-border)] bg-[var(--background)] shadow-2xl text-center flex flex-col items-center gap-4 animate-scale-up">
            {/* Decorative background gradients */}
            <div className="absolute -top-10 -right-10 w-28 h-28 bg-[var(--blush)]/25 rounded-full blur-xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-[var(--sage)]/30 rounded-full blur-xl pointer-events-none" />

            {/* Floral/Heart ornament */}
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[var(--eucalyptus)]/10 text-[var(--eucalyptus)] text-xl select-none animate-pulse">
              ♥
            </div>

            <h3 className="font-display text-2xl font-semibold text-[var(--foreground)] mt-1">
              ¡Confirmado!
            </h3>

            <p className="font-display italic text-sm text-[var(--foreground)] opacity-95 leading-relaxed px-2">
              "El amor no consiste en mirarse el uno al otro, sino en mirar juntos en la misma dirección."
            </p>

            <div className="w-full bg-white/50 border border-[var(--glass-border)] rounded-2xl p-4 my-1 text-left">
              <p className="text-[0.65rem] uppercase tracking-[0.15em] text-[var(--eucalyptus)] font-semibold mb-2">
                Lugares reservados ({visibleNames.length}):
              </p>
              <ul className="space-y-1.5">
                {visibleNames.map((name, i) => (
                  <li key={i} className="text-xs font-semibold text-[var(--foreground)] flex items-center gap-2">
                    <span className="text-[var(--eucalyptus)]">✓</span> {name.trim()}
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-xs text-[var(--foreground)] opacity-90 leading-relaxed px-1">
              {preview
                ? "Esta es una vista previa de la confirmación (sin cambios en la base de datos)."
                : "¡Qué alegría que nos acompañes! Nos vemos muy pronto para celebrar juntos."}
            </p>

            <button
              type="button"
              onClick={() => setShowModal(false)}
              style={{
                backgroundColor: "var(--eucalyptus)",
              }}
              className="mt-1 w-full py-3 rounded-full text-xs font-semibold uppercase tracking-widest text-white hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer shadow-md"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}
