import { VenueTypeEnum } from "@prisma/client";

import type {
  DressCodeInput,
  EventConfigInput,
  ScheduleItemInput,
  StoryItemInput,
  VenueInput,
} from "@/lib/admin/types";
import {
  createScheduleItem,
  createStoryItem,
  createDefaultEventIfNeeded,
  deleteScheduleItem,
  deleteStoryItem,
  getDressCode,
  getPrimaryEvent,
  getScheduleByEvent,
  getStoryByEvent,
  getVenueByType,
  updateScheduleItem,
  updateStoryItem,
  upsertDressCode,
  upsertEventConfig,
  upsertVenue,
} from "@/lib/admin/repositories/event-repository";
import { validateDressCodeInput } from "@/lib/admin/validation/dress-code-validation";
import { validateEventConfigInput } from "@/lib/admin/validation/event-validation";
import { validateScheduleItemInput } from "@/lib/admin/validation/schedule-validation";
import { validateStoryItemInput } from "@/lib/admin/validation/story-validation";
import { validateVenueInput } from "@/lib/admin/validation/venue-validation";

export async function getOrCreatePrimaryEvent() {
  const event = await createDefaultEventIfNeeded();
  return event;
}

export async function getAdminEventSnapshot() {
  const event = await getPrimaryEvent();

  if (!event) {
    return null;
  }

  const confirmedPeople = event.invitations.reduce(
    (sum, invitation) => sum + invitation.rsvpGuests.length,
    0,
  );

  const totalSlots = event.invitations.reduce((sum, invitation) => sum + invitation.maxGuests, 0);

  const ceremony = event.venues.find((venue) => venue.venueType === VenueTypeEnum.ceremony);
  const reception = event.venues.find((venue) => venue.venueType === VenueTypeEnum.reception);

  return {
    event,
    metrics: {
      totalInvitations: event.invitations.length,
      confirmedInvitations: event.invitations.filter((i) => i.status === "confirmed").length,
      openedInvitations: event.invitations.filter((i) => i.openedAt !== null).length,
      rsvpPending: event.invitations.filter(
        (i) => i.status === "sent" || i.status === "opened",
      ).length,
      confirmedPeople,
      pendingPeople: Math.max(totalSlots - confirmedPeople, 0),
    },
    checklist: {
      general: !!event.settings && !!event.heroContent,
      ceremony: !!ceremony,
      reception: !!reception,
      story: event.storyItems.length > 0,
      gallery: false,
      video: !!event.heroContent?.mainVideoUrl,
      dressCode: !!event.dressCode,
      agenda: event.scheduleItems.length > 0,
    },
  };
}

export async function updateEventConfig(input: EventConfigInput) {
  const parsed = validateEventConfigInput(input);

  if (!parsed.ok) {
    return parsed;
  }

  const event = await createDefaultEventIfNeeded();

  const updated = await upsertEventConfig({
    eventId: event.id,
    ...parsed.data,
  });

  return {
    ok: true as const,
    data: updated,
  };
}

export async function getVenueConfig(venueType: VenueTypeEnum) {
  const event = await createDefaultEventIfNeeded();
  return getVenueByType(event.id, venueType);
}

export async function saveVenueConfig(venueType: VenueTypeEnum, input: VenueInput) {
  const parsed = validateVenueInput(input);

  if (!parsed.ok) {
    return parsed;
  }

  const event = await createDefaultEventIfNeeded();

  const venue = await upsertVenue({
    eventId: event.id,
    venueType,
    ...parsed.data,
  });

  return {
    ok: true as const,
    data: venue,
  };
}

export async function getDressCodeConfig() {
  const event = await createDefaultEventIfNeeded();
  return getDressCode(event.id);
}

export async function saveDressCodeConfig(input: DressCodeInput) {
  const parsed = validateDressCodeInput(input);

  if (!parsed.ok) {
    return parsed;
  }

  const event = await createDefaultEventIfNeeded();

  const dressCode = await upsertDressCode({
    eventId: event.id,
    ...parsed.data,
  });

  return {
    ok: true as const,
    data: dressCode,
  };
}

export async function getStoryConfig() {
  const event = await createDefaultEventIfNeeded();
  return getStoryByEvent(event.id);
}

export async function createStoryConfigItem(input: StoryItemInput) {
  const parsed = validateStoryItemInput(input);

  if (!parsed.ok) {
    return parsed;
  }

  const event = await createDefaultEventIfNeeded();
  const storyItem = await createStoryItem({
    eventId: event.id,
    ...parsed.data,
  });

  return {
    ok: true as const,
    data: storyItem,
  };
}

export async function updateStoryConfigItem(storyItemId: string, input: StoryItemInput) {
  const parsed = validateStoryItemInput(input);

  if (!parsed.ok) {
    return parsed;
  }

  const storyItem = await updateStoryItem(storyItemId, parsed.data);

  return {
    ok: true as const,
    data: storyItem,
  };
}

export async function removeStoryConfigItem(storyItemId: string) {
  return deleteStoryItem(storyItemId);
}

export async function getScheduleConfig() {
  const event = await createDefaultEventIfNeeded();
  return getScheduleByEvent(event.id);
}

export async function createScheduleConfigItem(input: ScheduleItemInput) {
  const parsed = validateScheduleItemInput(input);

  if (!parsed.ok) {
    return parsed;
  }

  const event = await createDefaultEventIfNeeded();
  const scheduleItem = await createScheduleItem({
    eventId: event.id,
    title: parsed.data.title,
    description: parsed.data.description,
    eventTime: parsed.data.eventTime,
  });

  return {
    ok: true as const,
    data: scheduleItem,
  };
}

export async function updateScheduleConfigItem(scheduleItemId: string, input: ScheduleItemInput) {
  const parsed = validateScheduleItemInput(input);

  if (!parsed.ok) {
    return parsed;
  }

  const scheduleItem = await updateScheduleItem(scheduleItemId, {
    title: parsed.data.title,
    description: parsed.data.description,
    eventTime: parsed.data.eventTime,
    orderIndex: parsed.data.orderIndex ?? 1,
  });

  return {
    ok: true as const,
    data: scheduleItem,
  };
}

export async function removeScheduleConfigItem(scheduleItemId: string) {
  return deleteScheduleItem(scheduleItemId);
}
