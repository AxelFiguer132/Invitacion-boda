import { AdminShell } from "@/components/admin/admin-shell";
import { InvitationsManager } from "@/components/admin/invitations-manager";
import { getInvitationList } from "@/lib/admin/services/invitation-service";

export const dynamic = "force-dynamic";

export default async function AdminInvitationsPage() {
  const invitations = await getInvitationList().catch(() => []);

  return (
    <AdminShell
      title="Gestion de invitaciones"
      subtitle="Crea, edita, desactiva, reactiva y monitorea estado RSVP por invitacion."
    >
      <InvitationsManager initialData={invitations} />
    </AdminShell>
  );
}
