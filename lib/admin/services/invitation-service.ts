import { InvitationStatusEnum } from "@prisma/client";

import type { InvitationInput } from "@/lib/admin/types";
import {
  createInvitation,
  deleteInvitation,
  disableInvitation,
  listInvitations,
  reactivateInvitation,
  updateInvitation,
} from "@/lib/admin/repositories/invitation-repository";
import { createDefaultEventIfNeeded } from "@/lib/admin/repositories/event-repository";
import { validateInvitationInput } from "@/lib/admin/validation/invitation-validation";

function mapInvitation(invitation: {
  id: string;
  visibleName: string;
  maxGuests: number;
  inviteCode: string;
  status: InvitationStatusEnum;
  openedAt: Date | null;
  confirmedAt: Date | null;
  createdAt: Date;
  rsvpGuests: Array<{ fullName: string }>;
}) {
  return {
    id: invitation.id,
    visibleName: invitation.visibleName,
    maxGuests: invitation.maxGuests,
    inviteCode: invitation.inviteCode,
    status: invitation.status,
    openedAt: invitation.openedAt,
    confirmedAt: invitation.confirmedAt,
    createdAt: invitation.createdAt,
    confirmedCount: invitation.rsvpGuests.length,
    attendees: invitation.rsvpGuests.map((guest) => guest.fullName),
    inviteUrl: `/invitacion/${invitation.inviteCode}`,
  };
}

export async function getInvitationList() {
  const event = await createDefaultEventIfNeeded();
  const invitations = await listInvitations(event.id);

  return invitations.map(mapInvitation);
}

export async function createInvitationEntry(input: InvitationInput) {
  const parsed = validateInvitationInput(input);

  if (!parsed.ok) {
    return parsed;
  }

  const event = await createDefaultEventIfNeeded();
  const invitation = await createInvitation({
    eventId: event.id,
    ...parsed.data,
  });

  return {
    ok: true as const,
    data: mapInvitation(invitation),
  };
}

export async function updateInvitationEntry(
  invitationId: string,
  input: InvitationInput,
) {
  const parsed = validateInvitationInput(input);

  if (!parsed.ok) {
    return parsed;
  }

  const updated = await updateInvitation(invitationId, parsed.data);

  return {
    ok: true as const,
    data: mapInvitation(updated),
  };
}

export async function setInvitationDisabled(invitationId: string) {
  const updated = await disableInvitation(invitationId);
  return updated;
}

export async function setInvitationActive(invitationId: string) {
  const updated = await reactivateInvitation(invitationId);
  return updated;
}

export async function setInvitationDeleted(invitationId: string) {
  const updated = await deleteInvitation(invitationId);
  return updated;
}
