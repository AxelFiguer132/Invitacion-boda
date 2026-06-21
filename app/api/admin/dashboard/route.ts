import { NextResponse } from "next/server";

import { getAdminEventSnapshot } from "@/lib/admin/services/event-service";

export async function GET() {
  const snapshot = await getAdminEventSnapshot();

  if (!snapshot) {
    return NextResponse.json({ data: null });
  }

  return NextResponse.json({ data: snapshot });
}
