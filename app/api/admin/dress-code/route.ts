import { NextResponse } from "next/server";

import { getDressCodeConfig, saveDressCodeConfig } from "@/lib/admin/services/event-service";
import type { DressCodeInput } from "@/lib/admin/types";

export async function GET() {
  const dressCode = await getDressCodeConfig();
  return NextResponse.json({ data: dressCode });
}

export async function PUT(req: Request) {
  let body: DressCodeInput;

  try {
    body = (await req.json()) as DressCodeInput;
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const result = await saveDressCodeConfig(body);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, data: result.data });
}
