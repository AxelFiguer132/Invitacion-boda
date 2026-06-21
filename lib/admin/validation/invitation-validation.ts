import { InvitationStatusEnum } from "@prisma/client";

import { ALLOWED_INVITATION_STATUSES, type InvitationInput } from "@/lib/admin/types";

export function validateInvitationInput(input: InvitationInput) {
  const visibleName = input.visibleName.trim();

  if (visibleName.length < 2) {
    return { ok: false as const, error: "VISIBLE_NAME_REQUIRED" };
  }

  if (!Number.isInteger(input.maxGuests) || input.maxGuests < 1 || input.maxGuests > 15) {
    return { ok: false as const, error: "INVALID_MAX_GUESTS" };
  }

  if (!ALLOWED_INVITATION_STATUSES.includes(input.status)) {
    return { ok: false as const, error: "INVALID_STATUS" };
  }

  return {
    ok: true as const,
    data: {
      visibleName,
      maxGuests: input.maxGuests,
      status: input.status as InvitationStatusEnum,
    },
  };
}
