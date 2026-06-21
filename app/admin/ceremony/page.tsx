import { VenueTypeEnum } from "@prisma/client";

import { AdminShell } from "@/components/admin/admin-shell";
import { VenueForm } from "@/components/admin/venue-form";
import { getVenueConfig } from "@/lib/admin/services/event-service";

export const dynamic = "force-dynamic";

export default async function AdminCeremonyPage() {
  const venue = await getVenueConfig(VenueTypeEnum.ceremony).catch(() => null);

  return (
    <AdminShell
      title="Gestion de ceremonia"
      subtitle="Administra iglesia, direccion, mapas, horario e imagen principal."
    >
      <VenueForm
        venueType="ceremony"
        title="Ceremonia"
        initialData={
          venue
            ? {
                name: venue.name,
                address: venue.address,
                mapsUrl: venue.mapsUrl,
                startTime: venue.startTime.toISOString(),
                coverImagePath: venue.coverImagePath,
              }
            : null
        }
      />
    </AdminShell>
  );
}
