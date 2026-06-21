import { AdminShell } from "@/components/admin/admin-shell";
import { EventConfigForm } from "@/components/admin/event-config-form";
import { getOrCreatePrimaryEvent } from "@/lib/admin/services/event-service";

export const dynamic = "force-dynamic";

export default async function AdminEventPage() {
  const event = await getOrCreatePrimaryEvent().catch(() => null);

  if (!event) {
    return (
      <AdminShell title="Configuracion general" subtitle="No fue posible conectar con la base de datos.">
        <section className="rounded-[2rem] section-shell px-5 py-6 text-sm text-[#4f6051]">
          Verifica la conexion a base de datos y ejecuta la sincronizacion de Prisma.
        </section>
      </AdminShell>
    );
  }

  return (
    <AdminShell
      title="Configuracion general"
      subtitle="Define novios, fechas, frase principal, mensaje de bienvenida y contacto."
    >
      <EventConfigForm
        initialData={{
          id: event.id,
          coupleNames: event.coupleNames,
          weddingDatetime: event.weddingDatetime.toISOString(),
          rsvpDeadline: event.rsvpDeadline.toISOString(),
          phrase: event.settings?.shareTitle ?? "",
          welcomeMessage: event.heroContent?.welcomeMessage ?? "",
          contactWhatsapp: event.settings?.contactWhatsapp ?? "",
          mainVideoUrl: event.heroContent?.mainVideoUrl ?? "",
          showMusic: event.settings?.showMusic ?? false,
          musicUrl: event.settings?.musicUrl ?? "",
          theme: event.settings?.theme ?? "default",
          heroImagePath: event.heroContent?.heroImagePath ?? "",
        }}
      />
    </AdminShell>
  );
}
