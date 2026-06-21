import { AdminShell } from "@/components/admin/admin-shell";
import { AgendaManager } from "@/components/admin/agenda-manager";
import { getScheduleConfig } from "@/lib/admin/services/event-service";

export const dynamic = "force-dynamic";

export default async function AdminAgendaPage() {
  const agenda = await getScheduleConfig().catch(() => []);

  return (
    <AdminShell title="Agenda" subtitle="Administra horarios y actividades del evento.">
      <AgendaManager initialData={agenda} />
    </AdminShell>
  );
}
