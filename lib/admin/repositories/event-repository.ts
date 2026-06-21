import { VenueTypeEnum } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export async function getPrimaryEvent() {
  return prisma.weddingEvent.findFirst({
    orderBy: { createdAt: "asc" },
    include: {
      settings: true,
      heroContent: true,
      dressCode: true,
      venues: true,
      scheduleItems: true,
      storyItems: {
        where: { deletedAt: null },
      },
      invitations: {
        where: { deletedAt: null },
        include: {
          rsvpGuests: {
            where: { isConfirmed: true },
          },
        },
      },
    },
  });
}

export async function createDefaultEventIfNeeded() {
  const existing = await getPrimaryEvent();

  if (existing) {
    return existing;
  }

  const created = await prisma.weddingEvent.create({
    data: {
      slug: "boda-principal",
      coupleNames: "Axel & Axel",
      weddingDatetime: new Date("2027-02-14T16:00:00-06:00"),
      rsvpDeadline: new Date("2027-01-14T23:59:59-06:00"),
      timezone: "America/Mexico_City",
      status: "draft",
      settings: {
        create: {
          contactName: "Axel",
          contactWhatsapp: "+524400000000",
          shareTitle: "Axel & Axel",
          shareDescription: "Nos encantaria compartir este momento tan especial contigo.",
          showCountdown: true,
          showStory: true,
          showGallery: true,
          showVideo: true,
          showAgenda: true,
          showDressCode: true,
        },
      },
      heroContent: {
        create: {
          heroImagePath: "/hero/default.jpg",
          welcomeMessage: "Nos encantaria compartir este momento tan especial contigo.",
        },
      },
    },
    include: {
      settings: true,
      heroContent: true,
      venues: true,
      invitations: true,
    },
  });

  return created;
}

export async function upsertEventConfig(data: {
  eventId: string;
  coupleNames: string;
  weddingDatetime: Date;
  rsvpDeadline: Date;
  phrase: string;
  welcomeMessage: string;
  contactWhatsapp: string;
  mainVideoUrl?: string;
  showMusic?: boolean;
  musicUrl?: string | null;
  theme?: string;
  heroImagePath?: string;
}) {
  return prisma.weddingEvent.update({
    where: { id: data.eventId },
    data: {
      coupleNames: data.coupleNames,
      weddingDatetime: data.weddingDatetime,
      rsvpDeadline: data.rsvpDeadline,
      settings: {
        upsert: {
          create: {
            contactName: "Contacto",
            contactWhatsapp: data.contactWhatsapp,
            shareTitle: data.phrase,
            shareDescription: data.welcomeMessage,
            showCountdown: true,
            showStory: true,
            showGallery: true,
            showVideo: true,
            showAgenda: true,
            showDressCode: true,
            showMusic: data.showMusic ?? false,
            musicUrl: data.musicUrl ?? null,
            theme: data.theme ?? "default",
          },
          update: {
            contactWhatsapp: data.contactWhatsapp,
            shareTitle: data.phrase,
            shareDescription: data.welcomeMessage,
            showMusic: data.showMusic ?? false,
            musicUrl: data.musicUrl ?? null,
            theme: data.theme ?? "default",
          },
        },
      },
      heroContent: {
        upsert: {
          create: {
            heroImagePath: data.heroImagePath ?? "/hero/default.jpg",
            welcomeMessage: data.welcomeMessage,
            mainVideoUrl: data.mainVideoUrl || null,
          },
          update: {
            heroImagePath: data.heroImagePath ?? "/hero/default.jpg",
            welcomeMessage: data.welcomeMessage,
            mainVideoUrl: data.mainVideoUrl || null,
          },
        },
      },
    },
    include: {
      settings: true,
      heroContent: true,
    },
  });
}

export async function getVenueByType(eventId: string, venueType: VenueTypeEnum) {
  return prisma.eventVenue.findUnique({
    where: {
      eventId_venueType: {
        eventId,
        venueType,
      },
    },
  });
}

export async function upsertVenue(data: {
  eventId: string;
  venueType: VenueTypeEnum;
  name: string;
  address: string;
  mapsUrl: string;
  startTime: string;
  coverImagePath: string | null;
}) {
  return prisma.eventVenue.upsert({
    where: {
      eventId_venueType: {
        eventId: data.eventId,
        venueType: data.venueType,
      },
    },
    create: {
      eventId: data.eventId,
      venueType: data.venueType,
      name: data.name,
      address: data.address,
      mapsUrl: data.mapsUrl,
      startTime: new Date(`1970-01-01T${data.startTime}Z`),
      coverImagePath: data.coverImagePath,
    },
    update: {
      name: data.name,
      address: data.address,
      mapsUrl: data.mapsUrl,
      startTime: new Date(`1970-01-01T${data.startTime}Z`),
      coverImagePath: data.coverImagePath,
    },
  });
}

export async function getDressCode(eventId: string) {
  return prisma.eventDressCode.findUnique({
    where: { eventId },
  });
}

export async function upsertDressCode(data: {
  eventId: string;
  title: string;
  description: string;
  adultsOnly: boolean;
  adultsOnlyMessage: string;
  referenceImagePath: string | null;
}) {
  return prisma.eventDressCode.upsert({
    where: { eventId: data.eventId },
    create: {
      eventId: data.eventId,
      title: data.title,
      description: data.description,
      adultsOnly: data.adultsOnly,
      adultsOnlyMessage: data.adultsOnlyMessage,
      referenceImagePath: data.referenceImagePath,
    },
    update: {
      title: data.title,
      description: data.description,
      adultsOnly: data.adultsOnly,
      adultsOnlyMessage: data.adultsOnlyMessage,
      referenceImagePath: data.referenceImagePath,
    },
  });
}

export async function listStoryItems(eventId: string) {
  return prisma.eventStoryItem.findMany({
    where: {
      eventId,
      deletedAt: null,
    },
    orderBy: { orderIndex: "asc" },
  });
}

export async function getStoryByEvent(eventId: string) {
  return listStoryItems(eventId);
}

export async function createStoryItem(data: {
  eventId: string;
  title: string;
  description: string;
  imagePath: string | null;
  eventDate: Date | null;
}) {
  const currentMax = await prisma.eventStoryItem.aggregate({
    where: {
      eventId: data.eventId,
      deletedAt: null,
    },
    _max: {
      orderIndex: true,
    },
  });

  const nextOrder = (currentMax._max.orderIndex ?? 0) + 1;

  return prisma.eventStoryItem.create({
    data: {
      eventId: data.eventId,
      orderIndex: nextOrder,
      title: data.title,
      description: data.description,
      imagePath: data.imagePath,
      eventDate: data.eventDate,
    },
  });
}

export async function updateStoryItem(
  storyItemId: string,
  data: {
    title: string;
    description: string;
    imagePath: string | null;
    eventDate: Date | null;
  },
) {
  return prisma.eventStoryItem.update({
    where: { id: storyItemId },
    data: {
      title: data.title,
      description: data.description,
      imagePath: data.imagePath,
      eventDate: data.eventDate,
    },
  });
}

export async function deleteStoryItem(storyItemId: string) {
  return prisma.eventStoryItem.update({
    where: { id: storyItemId },
    data: {
      deletedAt: new Date(),
    },
  });
}

export async function listScheduleItems(eventId: string) {
  return prisma.eventScheduleItem.findMany({
    where: { eventId },
    orderBy: { orderIndex: "asc" },
  });
}

export async function getScheduleByEvent(eventId: string) {
  return listScheduleItems(eventId);
}

export async function createScheduleItem(data: {
  eventId: string;
  title: string;
  description: string | null;
  eventTime: string;
}) {
  const currentMax = await prisma.eventScheduleItem.aggregate({
    where: { eventId: data.eventId },
    _max: {
      orderIndex: true,
    },
  });

  const nextOrder = (currentMax._max.orderIndex ?? 0) + 1;

  return prisma.eventScheduleItem.create({
    data: {
      eventId: data.eventId,
      orderIndex: nextOrder,
      title: data.title,
      description: data.description,
      eventTime: new Date(`1970-01-01T${data.eventTime}Z`),
    },
  });
}

export async function updateScheduleItem(
  scheduleItemId: string,
  data: {
    title: string;
    description: string | null;
    eventTime: string;
    orderIndex: number;
  },
) {
  return prisma.eventScheduleItem.update({
    where: { id: scheduleItemId },
    data: {
      title: data.title,
      description: data.description,
      orderIndex: data.orderIndex,
      eventTime: new Date(`1970-01-01T${data.eventTime}Z`),
    },
  });
}

export async function deleteScheduleItem(scheduleItemId: string) {
  return prisma.eventScheduleItem.delete({
    where: { id: scheduleItemId },
  });
}
