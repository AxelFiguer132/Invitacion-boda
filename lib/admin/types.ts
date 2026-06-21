import { InvitationStatusEnum, VenueTypeEnum } from "@prisma/client";

export type EventConfigInput = {
  coupleNames: string;
  weddingDatetime: string;
  rsvpDeadline: string;
  phrase: string;
  welcomeMessage: string;
  contactWhatsapp: string;
  mainVideoUrl?: string;
  showMusic?: boolean;
  musicUrl?: string;
  theme?: string;
  heroImagePath?: string;
};

export type VenueInput = {
  name: string;
  address: string;
  mapsUrl: string;
  startTime: string;
  coverImagePath?: string | null;
};

export type InvitationInput = {
  visibleName: string;
  maxGuests: number;
  status: InvitationStatusEnum;
};

export type DressCodeInput = {
  title: string;
  description: string;
  adultsOnly: boolean;
  adultsOnlyMessage: string;
  referenceImagePath?: string | null;
};

export type StoryItemInput = {
  title: string;
  description: string;
  imagePath?: string | null;
  eventDate?: string | null;
};

export type ScheduleItemInput = {
  title: string;
  description?: string | null;
  eventTime: string;
  orderIndex?: number;
};

export const ALLOWED_INVITATION_STATUSES: InvitationStatusEnum[] = [
  InvitationStatusEnum.draft,
  InvitationStatusEnum.sent,
  InvitationStatusEnum.opened,
  InvitationStatusEnum.confirmed,
  InvitationStatusEnum.expired,
  InvitationStatusEnum.disabled,
];

export const ALLOWED_VENUE_TYPES: VenueTypeEnum[] = [
  VenueTypeEnum.ceremony,
  VenueTypeEnum.reception,
];
