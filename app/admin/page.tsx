import Link from "next/link";

import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminEventSnapshot } from "@/lib/admin/services/event-service";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const snapshot = await getAdminEventSnapshot().catch(() => null);

  if (!snapshot) {
    return (
      <AdminShell title="Dashboard" subtitle="No existe un evento configurado.">
        <section className="rounded-[2rem] section-shell px-5 py-6">
          <p className="text-sm text-[#4f6051]">Crea tu primera configuracion en la seccion de evento.</p>
          <Link
            href="/admin/event"
            className="mt-4 inline-flex rounded-full bg-[#7d9b76] px-4 py-2 text-sm font-semibold text-white"
          >
            Ir a configurar evento
          </Link>
        </section>
      </AdminShell>
    );
  }

  const { event, metrics, checklist } = snapshot;

  const statusLabel = event.status.toUpperCase();

  return (
    <AdminShell title="Dashboard operativo" subtitle="Monitorea invitaciones, RSVP y estado general del evento.">
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <article className="rounded-[1.5rem] section-shell px-4 py-5">
          <p className="text-sm text-[#60775c]">Total invitaciones</p>
          <p className="mt-2 text-3xl font-semibold text-[#304233]">{metrics.totalInvitations}</p>
        </article>
        <article className="rounded-[1.5rem] section-shell px-4 py-5">
          <p className="text-sm text-[#60775c]">Invitaciones abiertas</p>
          <p className="mt-2 text-3xl font-semibold text-[#304233]">{metrics.openedInvitations}</p>
        </article>
        <article className="rounded-[1.5rem] section-shell px-4 py-5">
          <p className="text-sm text-[#60775c]">Invitaciones confirmadas</p>
          <p className="mt-2 text-3xl font-semibold text-[#304233]">{metrics.confirmedInvitations}</p>
        </article>
        <article className="rounded-[1.5rem] section-shell px-4 py-5">
          <p className="text-sm text-[#60775c]">Personas confirmadas</p>
          <p className="mt-2 text-3xl font-semibold text-[#304233]">{metrics.confirmedPeople}</p>
        </article>
        <article className="rounded-[1.5rem] section-shell px-4 py-5">
          <p className="text-sm text-[#60775c]">Personas pendientes</p>
          <p className="mt-2 text-3xl font-semibold text-[#304233]">{metrics.pendingPeople}</p>
        </article>
        <article className="rounded-[1.5rem] section-shell px-4 py-5">
          <p className="text-sm text-[#60775c]">RSVP pendientes</p>
          <p className="mt-2 text-3xl font-semibold text-[#304233]">{metrics.rsvpPending}</p>
        </article>
      </section>

      <section className="rounded-[2rem] section-shell px-5 py-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-3xl text-[#304233]">Estado general</h2>
          <span className="rounded-full bg-[#eef4ec] px-3 py-1 text-xs font-semibold tracking-[0.18em] text-[#60775c]">
            {statusLabel}
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <ChecklistRow label="Configuracion general" complete={checklist.general} />
          <ChecklistRow label="Ceremonia" complete={checklist.ceremony} />
          <ChecklistRow label="Recepcion" complete={checklist.reception} />
          <ChecklistRow label="Agenda" complete={checklist.agenda} />
          <ChecklistRow label="Codigo vestimenta" complete={checklist.dressCode} />
          <ChecklistRow label="Historia" complete={checklist.story} />
          <ChecklistRow label="Galeria" complete={checklist.gallery} />
          <ChecklistRow label="Video" complete={checklist.video} />
        </div>
      </section>
    </AdminShell>
  );
}

function ChecklistRow({ label, complete }: { label: string; complete: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-[1.25rem] bg-white/80 px-4 py-3 soft-ring">
      <span className="text-sm font-medium text-[#304233]">{label}</span>
      <span className={complete ? "text-sm font-semibold text-[#3f6b45]" : "text-sm font-semibold text-[#b07152]"}>
        {complete ? "Listo" : "Pendiente"}
      </span>
    </div>
  );
}
