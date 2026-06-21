import { VenueTypeEnum } from "@prisma/client";

import { AdminShell } from "@/components/admin/admin-shell";
import { VenueForm } from "@/components/admin/venue-form";
import { getVenueConfig } from "@/lib/admin/services/event-service";

export const dynamic = "force-dynamic";

export default async function AdminReceptionPage() {
  const venue = await getVenueConfig(VenueTypeEnum.reception).catch(() => null);

  return (
    <AdminShell
      title="Gestion de recepcion"
      subtitle="Administra salon, direccion, mapas, horario e imagen principal."
    >
      <VenueForm
        venueType="reception"
        title="Recepcion"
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
