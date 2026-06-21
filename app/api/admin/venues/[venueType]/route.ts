import { VenueTypeEnum } from "@prisma/client";
import { NextResponse } from "next/server";

import { getVenueConfig, saveVenueConfig } from "@/lib/admin/services/event-service";
import type { VenueInput } from "@/lib/admin/types";

function parseVenueType(value: string): VenueTypeEnum | null {
  if (value === "ceremony") {
    return VenueTypeEnum.ceremony;
  }

  if (value === "reception") {
    return VenueTypeEnum.reception;
  }

  return null;
}

export async function GET(
  _: Request,
  context: { params: Promise<{ venueType: string }> },
) {
  const { venueType } = await context.params;
  const parsedType = parseVenueType(venueType);

  if (!parsedType) {
    return NextResponse.json({ error: "INVALID_VENUE_TYPE" }, { status: 400 });
  }

  const venue = await getVenueConfig(parsedType);
  return NextResponse.json({ data: venue });
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ venueType: string }> },
) {
  const { venueType } = await context.params;
  const parsedType = parseVenueType(venueType);

  if (!parsedType) {
    return NextResponse.json({ error: "INVALID_VENUE_TYPE" }, { status: 400 });
  }

  let body: VenueInput;

  try {
    body = (await req.json()) as VenueInput;
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const result = await saveVenueConfig(parsedType, body);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, data: result.data });
}
