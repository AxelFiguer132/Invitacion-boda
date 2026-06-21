import { AdminShell } from "@/components/admin/admin-shell";
import { DressCodeForm } from "@/components/admin/dress-code-form";
import { getDressCodeConfig } from "@/lib/admin/services/event-service";

export const dynamic = "force-dynamic";

export default async function AdminDressCodePage() {
  const dressCode = await getDressCodeConfig().catch(() => null);

  return (
    <AdminShell
      title="Codigo de vestimenta"
      subtitle="Configura texto principal, reglas y referencia visual."
    >
      <DressCodeForm initialData={dressCode} />
    </AdminShell>
  );
}
