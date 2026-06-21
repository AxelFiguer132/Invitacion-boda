import type { VenueInput } from "@/lib/admin/types";

function isValidTime(value: string) {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value);
}

function isValidUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateVenueInput(input: VenueInput) {
  const name = input.name.trim();
  const address = input.address.trim();
  const mapsUrl = input.mapsUrl.trim();

  if (name.length < 3) {
    return { ok: false as const, error: "VENUE_NAME_REQUIRED" };
  }

  if (address.length < 6) {
    return { ok: false as const, error: "VENUE_ADDRESS_REQUIRED" };
  }

  if (!isValidUrl(mapsUrl)) {
    return { ok: false as const, error: "INVALID_MAPS_URL" };
  }

  if (!isValidTime(input.startTime)) {
    return { ok: false as const, error: "INVALID_START_TIME" };
  }

  return {
    ok: true as const,
    data: {
      name,
      address,
      mapsUrl,
      startTime: `${input.startTime}:00`,
      coverImagePath: input.coverImagePath?.trim() || null,
    },
  };
}
