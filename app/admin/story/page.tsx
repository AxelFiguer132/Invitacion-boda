import { AdminShell } from "@/components/admin/admin-shell";
import { StoryManager } from "@/components/admin/story-manager";
import { getStoryConfig } from "@/lib/admin/services/event-service";

export const dynamic = "force-dynamic";

export default async function AdminStoryPage() {
  const story = await getStoryConfig().catch(() => []);

  return (
    <AdminShell
      title="Historia de los novios"
      subtitle="Administra capitulos, fechas e imagenes de su historia."
    >
      <StoryManager initialData={story} />
    </AdminShell>
  );
}
