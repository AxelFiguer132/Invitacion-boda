import { RsvpForm } from "@/components/public/rsvp-form";
import { SectionHeading } from "@/components/public/section-heading";
import { CountdownTimer } from "@/components/public/countdown-timer";
import { MusicPlayer } from "@/components/public/music-player";
import { FloatingPetals } from "@/components/public/floating-petals";
import {
  markInvitationOpened,
  type PublicInvitationPayload,
  getPublicInvitationByCode,
} from "@/lib/invitation/rpc";
import { weddingContent } from "@/lib/wedding-content";

type HomeViewModel = {
  inviteCode: string;
  inviteLabel: string;
  dateLabel: string;
  coupleNames: [string, string];
  welcomeMessage: string;
  phrase: string;
  weddingDatetime: string;
  inviteSummary: string;
  storyItems: Array<{ title: string; description: string; imagePath: string | null }>;
  agendaItems: Array<{ time: string; label: string }>;
  ceremony: { name: string; time: string; address: string; cta: string; coverImagePath: string | null; mapsUrl: string | null };
  reception: { name: string; time: string; address: string; cta: string; coverImagePath: string | null; mapsUrl: string | null };
  dressCode: { title: string; description: string; adultsOnlyMessage: string };
  rsvp: {
    maxGuests: number;
    deadline: string;
    status: string;
    locked: boolean;
    guestNames: string[];
  };
  contact: { text: string; cta: string };
  contactWhatsapp: string;
  videoUrl: string | null;
  galleryItems: Array<{ imagePath: string; caption: string | null }>;
  theme: string;
  showMusic: boolean;
  musicUrl: string | null;
  heroImagePath: string | null;
  preview: boolean;
  source: "mock" | "supabase";
};

function formatDate(value?: string, timeZone: string = "America/Mexico_City") {
  if (!value) {
    return weddingContent.dateLabel;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return weddingContent.dateLabel;
  }

  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone,
  }).format(date);
}

function formatTime(value?: string) {
  if (!value) {
    return "";
  }

  const normalized = value.slice(0, 5);
  const [hour, minute] = normalized.split(":").map(Number);

  if (Number.isNaN(hour) || Number.isNaN(minute)) {
    return value;
  }

  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;

  return `${hour12}:${minute.toString().padStart(2, "0")} ${period}`;
}

function getEmbedUrl(url: string) {
  if (!url) return "";
  const ytRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const ytMatch = url.match(ytRegex);
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }
  const vimeoRegex = /vimeo\.com\/(?:video\/)?([0-9]+)/;
  const vimeoMatch = url.match(vimeoRegex);
  if (vimeoMatch && vimeoMatch[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }
  return url;
}

function mapPayloadToViewModel(
  payload: PublicInvitationPayload,
  inviteCode: string,
  preview: boolean,
): HomeViewModel {
  const fallbackStory = weddingContent.storyItems;
  const fallbackAgenda = weddingContent.agendaItems;

  const coupleNamesRaw = payload.event?.couple_names?.split("&") ?? [];
  const coupleNames: [string, string] = [
    coupleNamesRaw[0]?.trim() || weddingContent.coupleNames[0],
    coupleNamesRaw[1]?.trim() || weddingContent.coupleNames[1],
  ];

  const venues = payload.venues ?? [];
  const ceremonyVenue = venues.find((venue) => venue.venue_type === "ceremony");
  const receptionVenue = venues.find((venue) => venue.venue_type === "reception");

  const storyItems =
    payload.story
      ?.sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
      .map((item) => ({
        title: item.title ?? "Historia",
        description: item.description ?? "",
        imagePath: item.image_path ?? null,
      })) ?? fallbackStory.map((item) => ({ ...item, imagePath: null }));

  const agendaItems =
    payload.schedule
      ?.sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
      .map((item) => ({
        time: formatTime(item.event_time) || "--:--",
        label: item.title ?? "Actividad",
      })) ?? fallbackAgenda;

  const weddingDateIso = payload.event?.wedding_datetime ?? new Date("2027-02-14T16:00:00-06:00").toISOString();
  const status = payload.invitation?.status ?? weddingContent.rsvp.status;
  const timezone = payload.event?.timezone ?? "America/Mexico_City";
  const locked = status === "expired" || status === "disabled";

  const galleryItems =
    payload.gallery
      ?.sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
      .map((item) => ({
        imagePath: item.image_path ?? "",
        caption: item.caption ?? null,
      })) ?? [];

  return {
    inviteCode,
    inviteLabel: payload.invitation?.visible_name ?? weddingContent.inviteLabel,
    dateLabel: formatDate(payload.event?.wedding_datetime, timezone),
    coupleNames,
    welcomeMessage:
      payload.hero?.welcome_message ?? weddingContent.welcomeMessage,
    phrase: payload.settings?.share_title ?? "",
    weddingDatetime: weddingDateIso,
    inviteSummary:
      payload.settings?.share_description ??
      payload.hero?.welcome_message ??
      weddingContent.inviteSummary,
    storyItems,
    agendaItems,
    ceremony: {
      name: ceremonyVenue?.name ?? weddingContent.ceremony.name,
      time: formatTime(ceremonyVenue?.start_time) || weddingContent.ceremony.time,
      address: ceremonyVenue?.address ?? weddingContent.ceremony.address,
      cta: weddingContent.ceremony.cta,
      coverImagePath: ceremonyVenue?.cover_image_path ?? null,
      mapsUrl: ceremonyVenue?.maps_url ?? null,
    },
    reception: {
      name: receptionVenue?.name ?? weddingContent.reception.name,
      time:
        formatTime(receptionVenue?.start_time) || weddingContent.reception.time,
      address: receptionVenue?.address ?? weddingContent.reception.address,
      cta: weddingContent.reception.cta,
      coverImagePath: receptionVenue?.cover_image_path ?? null,
      mapsUrl: receptionVenue?.maps_url ?? null,
    },
    dressCode: {
      title: payload.dress_code?.title ?? weddingContent.dressCode.title,
      description:
        payload.dress_code?.description ?? weddingContent.dressCode.description,
      adultsOnlyMessage:
        payload.dress_code?.adults_only_message ??
        weddingContent.dressCode.adultsOnlyMessage,
    },
    rsvp: {
      maxGuests: payload.invitation?.max_guests ?? weddingContent.rsvp.maxGuests,
      deadline: formatDate(payload.event?.rsvp_deadline, timezone),
      status,
      locked,
      guestNames:
        payload.rsvp_guests
          ?.filter((guest) => guest.is_confirmed)
          .map((guest) => guest.full_name ?? "")
          .filter(Boolean) ?? [],
    },
    contact: {
      text: weddingContent.contact.text,
      cta: weddingContent.contact.cta,
    },
    contactWhatsapp: payload.settings?.contact_whatsapp ?? "524400000000",
    videoUrl: payload.settings?.show_video !== false ? (payload.hero?.main_video_url ?? null) : null,
    showMusic: payload.settings?.show_music ?? false,
    musicUrl: payload.settings?.music_url ?? null,
    theme: payload.settings?.theme ?? "default",
    heroImagePath: payload.hero?.hero_image_path ?? null,
    galleryItems: payload.settings?.show_gallery !== false ? galleryItems : [],
    preview,
    source: "supabase",
  };
}

function getMockViewModel(inviteCode: string, preview: boolean): HomeViewModel {
  return {
    inviteCode,
    inviteLabel: weddingContent.inviteLabel,
    dateLabel: weddingContent.dateLabel,
    coupleNames: [weddingContent.coupleNames[0], weddingContent.coupleNames[1]],
    welcomeMessage: weddingContent.welcomeMessage,
    phrase: "Nos encanta compartir nuestro camino contigo.",
    weddingDatetime: new Date("2027-02-14T16:00:00-06:00").toISOString(),
    inviteSummary: weddingContent.inviteSummary,
    storyItems: weddingContent.storyItems.map((item) => ({ ...item, imagePath: null })),
    agendaItems: [...weddingContent.agendaItems],
    ceremony: { ...weddingContent.ceremony, coverImagePath: null, mapsUrl: "https://maps.google.com" },
    reception: { ...weddingContent.reception, coverImagePath: null, mapsUrl: "https://maps.google.com" },
    dressCode: { ...weddingContent.dressCode },
    rsvp: {
      maxGuests: weddingContent.rsvp.maxGuests,
      deadline: weddingContent.rsvp.deadline,
      status: weddingContent.rsvp.status,
      locked: false,
      guestNames: [],
    },
    contact: { ...weddingContent.contact },
    contactWhatsapp: "524400000000",
    videoUrl: null,
    showMusic: false,
    musicUrl: null,
    theme: "default",
    heroImagePath: null,
    galleryItems: [],
    preview,
    source: "mock",
  };
}

function HeartDivider() {
  return (
    <div className="heart-separator select-none relative z-10">
      <div className="heart-line" />
      <span className="text-[var(--eucalyptus)] text-xs">♥</span>
      <div className="heart-line" />
    </div>
  );
}

function HangingEucalyptus() {
  return (
    <div className="absolute top-0 inset-x-0 flex justify-center pointer-events-none z-0">
      <svg
        width="340"
        height="140"
        viewBox="0 -30 340 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="opacity-85 filter drop-shadow-[0_2px_8px_rgba(96,119,92,0.15)]"
      >
        <defs>
          {/* Detailed Leaf Template */}
          <g id="realistic-leaf">
            {/* Shadow/Backside of leaf */}
            <path
              d="M 0 0 C -7 -12, -6 -24, 0 -32 C 6 -24, 7 -12, 0 0 Z"
              fill="var(--sage)"
              opacity="0.85"
            />
            {/* Center vein */}
            <path
              d="M 0 0 L 0 -32"
              stroke="var(--eucalyptus)"
              strokeWidth="0.8"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* Side veins */}
            <path
              d="M 0 -8 Q -4 -12, -5 -13"
              stroke="var(--eucalyptus)"
              strokeWidth="0.5"
              opacity="0.4"
            />
            <path
              d="M 0 -8 Q 4 -12, 5 -13"
              stroke="var(--eucalyptus)"
              strokeWidth="0.5"
              opacity="0.4"
            />
            <path
              d="M 0 -16 Q -4 -20, -5 -21"
              stroke="var(--eucalyptus)"
              strokeWidth="0.5"
              opacity="0.4"
            />
            <path
              d="M 0 -16 Q 4 -20, 5 -21"
              stroke="var(--eucalyptus)"
              strokeWidth="0.5"
              opacity="0.4"
            />
            <path
              d="M 0 -24 Q -3 -27, -4 -28"
              stroke="var(--eucalyptus)"
              strokeWidth="0.5"
              opacity="0.4"
            />
            <path
              d="M 0 -24 Q 3 -27, 4 -28"
              stroke="var(--eucalyptus)"
              strokeWidth="0.5"
              opacity="0.4"
            />
          </g>

          {/* Premium Blossom Template */}
          <g id="realistic-flower">
            {/* Outer Petals (5 petals with beautiful heart-like shapes) */}
            <g fill="var(--blush)" opacity="0.98">
              {/* Petal 1 */}
              <path d="M 0 0 C -14 -12, -12 -28, 0 -28 C 12 -28, 14 -12, 0 0 Z" />
              {/* Petal 2 */}
              <path d="M 0 0 C -14 -12, -12 -28, 0 -28 C 12 -28, 14 -12, 0 0 Z" transform="rotate(72)" />
              {/* Petal 3 */}
              <path d="M 0 0 C -14 -12, -12 -28, 0 -28 C 12 -28, 14 -12, 0 0 Z" transform="rotate(144)" />
              {/* Petal 4 */}
              <path d="M 0 0 C -14 -12, -12 -28, 0 -28 C 12 -28, 14 -12, 0 0 Z" transform="rotate(216)" />
              {/* Petal 5 */}
              <path d="M 0 0 C -14 -12, -12 -28, 0 -28 C 12 -28, 14 -12, 0 0 Z" transform="rotate(288)" />
            </g>
            {/* Inner Petals (rotated 36 deg to offset, slightly smaller, colored in var(--sand)) */}
            <g fill="var(--sand)" opacity="0.95" transform="scale(0.82) rotate(36)">
              <path d="M 0 0 C -14 -12, -12 -28, 0 -28 C 12 -28, 14 -12, 0 0 Z" />
              <path d="M 0 0 C -14 -12, -12 -28, 0 -28 C 12 -28, 14 -12, 0 0 Z" transform="rotate(72)" />
              <path d="M 0 0 C -14 -12, -12 -28, 0 -28 C 12 -28, 14 -12, 0 0 Z" transform="rotate(144)" />
              <path d="M 0 0 C -14 -12, -12 -28, 0 -28 C 12 -28, 14 -12, 0 0 Z" transform="rotate(216)" />
              <path d="M 0 0 C -14 -12, -12 -28, 0 -28 C 12 -28, 14 -12, 0 0 Z" transform="rotate(288)" />
            </g>
            {/* Floral center/disk */}
            <circle cx="0" cy="0" r="6" fill="var(--blush)" />
            <circle cx="0" cy="0" r="4.5" fill="var(--sand)" />
            {/* Radiating stamens */}
            <g stroke="var(--eucalyptus)" strokeWidth="0.8" opacity="0.9">
              <line x1="0" y1="0" x2="0" y2="-9" />
              <line x1="0" y1="0" x2="8.5" y2="-2.8" />
              <line x1="0" y1="0" x2="5.3" y2="7.3" />
              <line x1="0" y1="0" x2="-5.3" y2="7.3" />
              <line x1="0" y1="0" x2="-8.5" y2="-2.8" />
            </g>
            {/* Stamen heads */}
            <g fill="var(--eucalyptus)">
              <circle cx="0" cy="-9" r="1.3" />
              <circle cx="8.5" cy="-2.8" r="1.3" />
              <circle cx="5.3" cy="7.3" r="1.3" />
              <circle cx="-5.3" cy="7.3" r="1.3" />
              <circle cx="-8.5" cy="-2.8" r="1.3" />
            </g>
            {/* Very center dot */}
            <circle cx="0" cy="0" r="2.2" fill="var(--eucalyptus)" />
          </g>

          {/* Half-Open Bud Template */}
          <g id="realistic-bud">
            {/* Stem receptacle */}
            <path d="M -5 0 C -3 6, 3 6, 5 0 C 4 -4, -4 -4, -5 0 Z" fill="var(--eucalyptus)" />
            {/* Petals */}
            <path d="M -4 0 C -7 -11, -3 -18, 0 -20 C 3 -18, 7 -11, 4 0 Z" fill="var(--blush)" opacity="0.98" />
            <path d="M -2 0 C -4 -9, -1 -15, 0 -17 C 1 -15, 4 -9, 2 0 Z" fill="var(--sand)" opacity="0.95" />
            {/* Outer Sepals */}
            <path d="M -6 0 C -5 -6, -3 -9, -2 -10 C -3 -6, -4 -3, -5 0 Z" fill="var(--eucalyptus)" />
            <path d="M 6 0 C 5 -6, 3 -9, 2 -10 C 3 -6, 4 -3, 5 0 Z" fill="var(--eucalyptus)" />
          </g>

          {/* Closed Bud Template */}
          <g id="closed-bud">
            <path d="M -3 0 C -2 4, 2 4, 3 0 C 2 -3, -2 -3, -3 0 Z" fill="var(--eucalyptus)" />
            <path d="M -2 0 C -3.5 -7, 0 -11, 0 -11 C 0 -11, 3.5 -7, 2 0 Z" fill="var(--blush)" />
            <path d="M -4 0 C -3 -5, -1 -8, -1 -8 C -2 -5, -3 -2, -4 0 Z" fill="var(--eucalyptus)" />
            <path d="M 4 0 C 3 -5, 1 -8, 1 -8 C 2 -5, 3 -2, 4 0 Z" fill="var(--eucalyptus)" />
          </g>

          {/* Accent Flower Template */}
          <g id="accent-flower">
            <g fill="var(--sand)" opacity="0.9">
              <circle cx="0" cy="-4.5" r="4" />
              <circle cx="-4.5" cy="0" r="4" />
              <circle cx="4.5" cy="0" r="4" />
              <circle cx="0" cy="4.5" r="4" />
            </g>
            <circle cx="0" cy="0" r="2.5" fill="var(--blush)" />
            <circle cx="0" cy="0" r="1.2" fill="var(--eucalyptus)" />
          </g>
        </defs>

        {/* Branch stems (double stroke for realistic width/texture) */}
        <path
          d="M 10 4 C 70 12, 130 18, 170 15 C 210 12, 270 6, 330 1"
          stroke="var(--eucalyptus)"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.8"
        />
        <path
          d="M 12 6 C 72 13, 128 17, 170 16 C 212 14, 268 8, 328 3"
          stroke="var(--sage)"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.5"
        />

        {/* Background Leaves (softer opacity, placed behind flowers) */}
        <use href="#realistic-leaf" x="0" y="0" transform="translate(45, 8) rotate(-70) scale(0.8)" />
        <use href="#realistic-leaf" x="0" y="0" transform="translate(82, 12) rotate(-40) scale(0.95)" />
        <use href="#realistic-leaf" x="0" y="0" transform="translate(125, 16) rotate(30) scale(0.9)" />
        <use href="#realistic-leaf" x="0" y="0" transform="translate(148, 16) rotate(8) scale(1.05)" />
        <use href="#realistic-leaf" x="0" y="0" transform="translate(192, 16) rotate(-8) scale(1.05)" />
        <use href="#realistic-leaf" x="0" y="0" transform="translate(215, 15) rotate(-30) scale(0.9)" />
        <use href="#realistic-leaf" x="0" y="0" transform="translate(258, 12) rotate(40) scale(0.95)" />
        <use href="#realistic-leaf" x="0" y="0" transform="translate(295, 7) rotate(70) scale(0.8)" />

        {/* Secondary Hanging Leaves (to create density) */}
        <use href="#realistic-leaf" x="0" y="0" transform="translate(105, 15) rotate(-15) scale(0.8)" />
        <use href="#realistic-leaf" x="0" y="0" transform="translate(170, 18) rotate(0) scale(1.1)" />
        <use href="#realistic-leaf" x="0" y="0" transform="translate(235, 14) rotate(15) scale(0.8)" />

        {/* Accent Flowers */}
        <use href="#accent-flower" x="0" y="0" transform="translate(90, 24) scale(0.65) rotate(20)" />
        <use href="#accent-flower" x="0" y="0" transform="translate(135, 23) scale(0.7) rotate(-10)" />
        <use href="#accent-flower" x="0" y="0" transform="translate(170, 34) scale(0.85) rotate(45)" />
        <use href="#accent-flower" x="0" y="0" transform="translate(205, 21) scale(0.7) rotate(15)" />
        <use href="#accent-flower" x="0" y="0" transform="translate(250, 23) scale(0.65) rotate(-20)" />

        {/* Closed buds at the thin ends */}
        <use href="#closed-bud" x="0" y="0" transform="translate(35, 6) rotate(-80) scale(0.75)" />
        <use href="#closed-bud" x="0" y="0" transform="translate(305, 4) rotate(80) scale(0.75)" />

        {/* Half-open buds transitioning to flowers */}
        <use href="#realistic-bud" x="0" y="0" transform="translate(65, 10) rotate(-45) scale(0.85)" />
        <use href="#realistic-bud" x="0" y="0" transform="translate(275, 8) rotate(45) scale(0.85)" />

        {/* Main Blossoms (Fully Open, detailed, layering on top) */}
        <use href="#realistic-flower" x="0" y="0" transform="translate(110, 14) rotate(12) scale(0.9)" />
        <use href="#realistic-flower" x="0" y="0" transform="translate(170, 17) rotate(-4) scale(1.18)" />
        <use href="#realistic-flower" x="0" y="0" transform="translate(230, 13) rotate(-16) scale(0.9)" />
      </svg>
    </div>
  );
}

function CardLeafWatermark() {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="card-watermark"
    >
      <path d="M50 90 Q42 62, 50 15" />
      <path d="M50 72 C32 67, 28 57, 50 48" />
      <path d="M50 53 C68 48, 72 38, 50 29" />
      <path d="M50 34 C32 29, 28 19, 50 10" />
    </svg>
  );
}

function CardCornerLeaves() {
  return (
    <>
      <svg
        width="45"
        height="45"
        viewBox="0 0 50 50"
        fill="none"
        stroke="var(--eucalyptus)"
        strokeWidth="0.8"
        className="absolute top-2 left-2 opacity-15 pointer-events-none"
      >
        <path d="M5 45 Q5 5, 45 5" />
        <path d="M12 25 Q2 20, 5 15" />
        <path d="M25 12 Q20 2, 15 5" />
      </svg>
      <svg
        width="45"
        height="45"
        viewBox="0 0 50 50"
        fill="none"
        stroke="var(--eucalyptus)"
        strokeWidth="0.8"
        className="absolute bottom-2 right-2 opacity-15 pointer-events-none rotate-180"
      >
        <path d="M5 45 Q5 5, 45 5" />
        <path d="M12 25 Q2 20, 5 15" />
        <path d="M25 12 Q20 2, 15 5" />
      </svg>
    </>
  );
}

function WatercolorSplashLeft() {
  return (
    <svg
      viewBox="0 0 500 500"
      className="watercolor-splash absolute top-[-50px] left-[-150px] w-[350px] h-[350px] sm:w-[500px] sm:h-[500px]"
      fill="var(--blush)"
    >
      <path d="M380,180 C440,240 480,310 440,370 C400,430 280,480 200,450 C120,420 80,310 90,230 C100,150 160,100 230,90 C300,80 320,120 380,180 Z" />
    </svg>
  );
}

function WatercolorSplashRight() {
  return (
    <svg
      viewBox="0 0 500 500"
      className="watercolor-splash absolute top-[750px] right-[-150px] w-[350px] h-[350px] sm:w-[500px] sm:h-[500px]"
      fill="var(--sage)"
    >
      <path d="M350,150 C410,210 430,290 390,360 C350,430 250,490 170,460 C90,430 30,310 40,230 C50,150 130,110 200,90 C270,70 290,90 350,150 Z" />
    </svg>
  );
}

function WatercolorSplashBottom() {
  return (
    <svg
      viewBox="0 0 500 500"
      className="watercolor-splash absolute bottom-0 left-[-100px] w-[300px] h-[300px] sm:w-[450px] sm:h-[450px]"
      fill="var(--blush)"
    >
      <path d="M390,200 C430,260 410,340 370,400 C330,460 270,500 200,480 C130,460 50,380 60,300 C70,220 170,140 240,130 C310,120 350,140 390,200 Z" />
    </svg>
  );
}

function HeroPhotoFrame({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative mx-auto w-full max-w-[260px] aspect-[3/4] my-6 z-10 select-none">
      {/* Offset border shadow layer */}
      <div className="absolute inset-0 border border-[var(--eucalyptus)]/30 rounded-t-[130px] rounded-b-2xl transform translate-x-1.5 translate-y-1.5 pointer-events-none z-0" />

      {/* Portrait photo container with top arch */}
      <div className="relative w-full h-full rounded-t-[130px] rounded-b-2xl overflow-hidden border-2 border-white shadow-md bg-[var(--sand)] z-10">
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* Eucalyptus botanical leaf branch overlays */}
      {/* Left branch */}
      <svg
        width="60"
        height="60"
        viewBox="0 0 60 60"
        fill="none"
        stroke="var(--eucalyptus)"
        strokeWidth="1.2"
        className="absolute bottom-[-10px] left-[-20px] z-20 opacity-80"
      >
        <path d="M10 50 Q20 50, 45 25" />
        <path d="M22 43 C16 43, 15 36, 25 38" fill="var(--sage)" className="opacity-40" />
        <path d="M32 33 C26 33, 25 26, 35 28" fill="var(--sage)" className="opacity-40" />
        <path d="M42 23 C36 23, 35 16, 45 18" fill="var(--sage)" className="opacity-40" />
      </svg>
      {/* Right branch */}
      <svg
        width="60"
        height="60"
        viewBox="0 0 60 60"
        fill="none"
        stroke="var(--eucalyptus)"
        strokeWidth="1.2"
        className="absolute bottom-[-10px] right-[-20px] z-20 opacity-80 scale-x-[-1]"
      >
        <path d="M10 50 Q20 50, 45 25" />
        <path d="M22 43 C16 43, 15 36, 25 38" fill="var(--sage)" className="opacity-40" />
        <path d="M32 33 C26 33, 25 26, 35 28" fill="var(--sage)" className="opacity-40" />
        <path d="M42 23 C36 23, 35 16, 45 18" fill="var(--sage)" className="opacity-40" />
      </svg>

      {/* Top leaves branch overlay */}
      <svg
        width="80"
        height="40"
        viewBox="0 0 80 40"
        fill="none"
        stroke="var(--eucalyptus)"
        strokeWidth="1"
        className="absolute top-[-12px] left-1/2 transform -translate-x-1/2 z-20 opacity-70"
      >
        <path d="M10 20 Q40 5, 70 20" />
        <path d="M30 14 C24 10, 26 5, 33 8" fill="var(--sage)" className="opacity-30" />
        <path d="M50 14 C44 10, 46 5, 53 8" fill="var(--sage)" className="opacity-30" />
      </svg>
    </div>
  );
}

export async function GuestInvitationView({
  inviteCode,
  preview,
}: {
  inviteCode: string;
  preview: boolean;
}) {
  const initialView = getMockViewModel(inviteCode, preview);

  let viewModel = initialView;

  if (inviteCode) {
    const { data } = await getPublicInvitationByCode(inviteCode, preview);

    if (data) {
      if (!preview) {
        await markInvitationOpened({ inviteCode });
      }

      viewModel = mapPayloadToViewModel(data, inviteCode, preview);
    }
  }

  return (
    <main className="relative w-full min-h-screen flex flex-col items-center overflow-x-hidden">
      <script
        dangerouslySetInnerHTML={{
          __html: `
            (function() {
              const theme = "${viewModel.theme}";
              const html = document.documentElement;
              html.classList.remove('theme-rose', 'theme-lavender', 'theme-sand');
              if (theme && theme !== 'default') {
                html.classList.add('theme-' + theme);
              }
            })();
          `
        }}
      />

      {/* Organic Watercolor Background Splashes */}
      <WatercolorSplashLeft />
      <WatercolorSplashRight />
      <WatercolorSplashBottom />

      {/* Hanging Eucalyptus branch at the top edge */}
      <HangingEucalyptus />

      {/* Fixed background blobs */}
      <div className="bg-blob-1" />
      <div className="bg-blob-2" />

      {/* Floating interactive petals */}
      <FloatingPetals />

      {/* Hero Section */}
      <section className="hero w-full max-w-md sm:max-w-lg flex flex-col gap-4 pt-6 pb-0 px-6 relative overflow-hidden">
        <div className="relative z-10 flex flex-col">
          {viewModel.preview && (
            <div className="w-full max-w-sm mx-auto rounded-2xl bg-[var(--eucalyptus)]/10 px-3 py-2 text-xs text-[var(--foreground)] font-semibold soft-ring text-center border border-[var(--eucalyptus)]/20">
              Vista previa de la invitación
            </div>
          )}

          <div className="flex items-center justify-between text-[0.7rem] uppercase tracking-[0.32em] text-[var(--eucalyptus)] px-2 pt-4">
            <span className="rounded-full bg-white/70 px-3 py-1 soft-ring">{viewModel.inviteLabel}</span>
          </div>

          <div className="space-y-4 pb-0 pt-4 text-center">
            <div className="space-y-3">
              <h1 className="hero-name my-4">
                {viewModel.coupleNames[0]}
                <span className="italic font-display mx-4 text-[var(--eucalyptus)] font-normal">&</span>
                {viewModel.coupleNames[1]}
              </h1>
            </div>

            {viewModel.heroImagePath && viewModel.heroImagePath !== "/hero/default.jpg" && viewModel.heroImagePath.trim() !== "" && (
              <HeroPhotoFrame src={viewModel.heroImagePath} alt={viewModel.coupleNames.join(" & ")} />
            )}

            {viewModel.phrase && (
              <p className="mx-auto max-w-xs text-sm italic font-display text-[var(--eucalyptus)] px-4">
                "{viewModel.phrase}"
              </p>
            )}

            {/* Fecha llamativa y Reloj */}
            <div className="space-y-1 mt-6 mb-4">
              <div className="font-display text-2xl sm:text-3xl tracking-[0.1em] text-[var(--eucalyptus)] font-semibold">
                {viewModel.dateLabel.toUpperCase()}
              </div>
              <div className="w-full max-w-xs sm:max-w-sm mx-auto relative z-10">
                <CountdownTimer targetDateIso={viewModel.weddingDatetime} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <HeartDivider />

      {/* Mensaje de Bienvenida (Sección Independiente) */}
      <section className="w-full max-w-md sm:max-w-lg px-6 py-2 text-center relative z-10">
        <p className="font-display italic text-base leading-relaxed text-[var(--foreground)] opacity-90 font-medium">
          {viewModel.welcomeMessage}
        </p>
      </section>

      <HeartDivider />

      {/* Timeline Section */}
      <section className="w-full max-w-md sm:max-w-lg lg:max-w-4xl px-6 relative z-10">
        <SectionHeading eyebrow="Historia" title="Nuestro camino hasta aquí" />

        <div className="relative mt-8">
          {/* Mobile-only vertical line */}
          <div className="timeline-line lg:hidden" />
          {/* Desktop-only vertical line */}
          <div className="timeline-line-desktop hidden lg:block" />

          <div className="space-y-8 lg:space-y-12">
            {viewModel.storyItems.map((item, index) => {
              const isEven = index % 2 === 0;
              return (
                <div
                  key={item.title}
                  className="relative timeline-container lg:timeline-container-desktop lg:grid lg:grid-cols-2 lg:gap-12 lg:items-center"
                >
                  {/* Mobile timeline dot */}
                  <div className="timeline-dot lg:hidden" />

                  {/* Desktop timeline dot */}
                  <div className="timeline-dot-desktop-left hidden lg:block" />

                  {/* Left Column (Desktop) */}
                  {isEven ? (
                    <div className="w-full lg:px-6">
                      <div className="glass-panel p-5 transition-all duration-300 hover:shadow-md text-left relative overflow-hidden">
                        <CardLeafWatermark />
                        <div className="relative z-10">
                          {item.imagePath && (
                            <div className="relative mb-4 h-48 w-full overflow-hidden rounded-xl bg-[var(--background)]">
                              <img
                                src={item.imagePath}
                                alt={item.title}
                                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                              />
                            </div>
                          )}
                          <p className="eyebrow text-xs font-semibold">Capítulo {index + 1}</p>
                          <h3 className="font-display mt-2 text-xl text-[var(--foreground)]">{item.title}</h3>
                          <p className="body-text mt-2 text-sm leading-6 text-[var(--foreground)] opacity-85">{item.description}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="hidden lg:block" />
                  )}

                  {/* Right Column (Desktop) */}
                  {!isEven ? (
                    <div className="w-full lg:px-6">
                      <div className="glass-panel p-5 transition-all duration-300 hover:shadow-md text-left relative overflow-hidden">
                        <CardLeafWatermark />
                        <div className="relative z-10">
                          {item.imagePath && (
                            <div className="relative mb-4 h-48 w-full overflow-hidden rounded-xl bg-[var(--background)]">
                              <img
                                src={item.imagePath}
                                alt={item.title}
                                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                              />
                            </div>
                          )}
                          <p className="eyebrow text-xs font-semibold">Capítulo {index + 1}</p>
                          <h3 className="font-display mt-2 text-xl text-[var(--foreground)]">{item.title}</h3>
                          <p className="body-text mt-2 text-sm leading-6 text-[var(--foreground)] opacity-85">{item.description}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="hidden lg:block" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {viewModel.videoUrl && (
        <>
          <HeartDivider />
          <section className="w-full max-w-md sm:max-w-lg px-6 relative z-10">
            <SectionHeading eyebrow="Video" title="Un mensaje especial" />
            <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-[1.5rem] bg-black shadow-sm border border-[var(--glass-border)]">
              <iframe
                src={getEmbedUrl(viewModel.videoUrl)}
                title="Video de boda"
                className="absolute inset-0 h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </section>
        </>
      )}

      <HeartDivider />

      {/* Locations Section */}
      <section className="w-full max-w-md sm:max-w-lg lg:max-w-4xl px-6 relative z-10">
        <SectionHeading eyebrow="Ubicaciones" title="¿Dónde nos vemos?" />
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Ceremony */}
          <div className="glass-panel p-6 shadow-sm soft-ring flex flex-col justify-between text-left relative overflow-hidden">
            <CardLeafWatermark />
            <div className="relative z-10 flex flex-col justify-between h-full w-full">
              <div>
                {viewModel.ceremony.coverImagePath && (
                  <div className="relative mb-4 h-44 w-full overflow-hidden rounded-xl bg-[var(--background)]">
                    <img
                      src={viewModel.ceremony.coverImagePath}
                      alt={viewModel.ceremony.name}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                )}
                <p className="eyebrow">Ceremonia</p>
                <h3 className="font-display mt-2 text-2xl text-[var(--foreground)]">{viewModel.ceremony.name}</h3>
                <p className="body-text mt-3 text-sm leading-relaxed">{viewModel.ceremony.time} · {viewModel.ceremony.address}</p>
              </div>
              {viewModel.ceremony.mapsUrl && (
                <div>
                  <a
                    href={viewModel.ceremony.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-6 inline-flex items-center justify-center rounded-full border border-[var(--eucalyptus)] bg-transparent px-5 py-2.5 text-xs font-semibold tracking-wider text-[var(--foreground)] hover:bg-[var(--eucalyptus)]/10 active:scale-[0.98] transition-all"
                  >
                    Ver ubicación
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Reception */}
          <div className="glass-panel p-6 shadow-sm soft-ring flex flex-col justify-between text-left relative overflow-hidden">
            <CardLeafWatermark />
            <div className="relative z-10 flex flex-col justify-between h-full w-full">
              <div>
                {viewModel.reception.coverImagePath && (
                  <div className="relative mb-4 h-44 w-full overflow-hidden rounded-xl bg-[var(--background)]">
                    <img
                      src={viewModel.reception.coverImagePath}
                      alt={viewModel.reception.name}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                )}
                <p className="eyebrow">Recepción</p>
                <h3 className="font-display mt-2 text-2xl text-[var(--foreground)]">{viewModel.reception.name}</h3>
                <p className="body-text mt-3 text-sm leading-relaxed">{viewModel.reception.time} · {viewModel.reception.address}</p>
              </div>
              {viewModel.reception.mapsUrl && (
                <div>
                  <a
                    href={viewModel.reception.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-6 inline-flex items-center justify-center rounded-full border border-[var(--eucalyptus)] bg-transparent px-5 py-2.5 text-xs font-semibold tracking-wider text-[var(--foreground)] hover:bg-[var(--eucalyptus)]/10 active:scale-[0.98] transition-all"
                  >
                    Ver ubicación
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {viewModel.galleryItems.length > 0 && (
        <>
          <HeartDivider />
          {/* Gallery Section */}
          <section className="w-full max-w-md sm:max-w-lg px-6 relative z-10">
            <SectionHeading eyebrow="Galería" title="Nuestros momentos" />
            <div className="mt-8 grid grid-cols-2 gap-3">
              {viewModel.galleryItems.map((item, index) => (
                <div key={index} className="group relative aspect-square overflow-hidden rounded-2xl shadow-sm transition-all duration-300 hover:shadow-md bg-[var(--sand)]">
                  <img
                    src={item.imagePath}
                    alt={item.caption || "Galería"}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-110"
                  />
                  {item.caption && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2 text-white text-[0.7rem] opacity-0 transition-opacity duration-300 group-hover:opacity-100 text-center">
                      {item.caption}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <HeartDivider />

      {/* Agenda Section */}
      <section className="w-full max-w-md sm:max-w-lg px-6 relative z-10">
        <SectionHeading eyebrow="Agenda" />
        <div className="mt-8 max-w-md mx-auto w-full divide-y divide-[var(--glass-border)] border-t border-b border-[var(--glass-border)] relative z-10">
          {viewModel.agendaItems.map((item) => (
            <div key={item.time + item.label} className="flex items-center justify-between py-4 px-2">
              <span className="time-display">{item.time}</span>
              <span className="text-sm font-medium text-[var(--foreground)] tracking-wide">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      <HeartDivider />

      {/* Dress Code Section */}
      <section className="w-full max-w-md sm:max-w-lg px-6 relative z-10">
        <div className="glass-panel p-6 shadow-sm soft-ring text-center w-full relative overflow-hidden">
          <CardLeafWatermark />
          <div className="relative z-10">
            <SectionHeading
              eyebrow="Código de vestimenta"
              title={viewModel.dressCode.title}
              description={viewModel.dressCode.description}
            />
            {viewModel.dressCode.adultsOnlyMessage && (
              <div className="mt-6 inline-block rounded-full bg-[var(--sand)] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--foreground)] border border-[var(--glass-border)]">
                {viewModel.dressCode.adultsOnlyMessage}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="w-full mt-8" />

      {/* RSVP, Contact, and Footer Smoothly Grouped on RSVP sand background */}
      <div className="rsvp-section w-full pb-8 flex flex-col items-center gap-8">
        {/* RSVP Section */}
        <section id="reserva" className="w-full max-w-md sm:max-w-lg px-6 relative z-10 pt-4">
          <SectionHeading
            eyebrow="RSVP"
            title="Confirma tu asistencia"
            description="Tu confirmación es muy importante para nosotros, se guardará en tiempo real y se bloqueará automáticamente cuando la fecha límite termine."
          />

          <div className="mt-6 rounded-[1.75rem] bg-[var(--glass)] p-5 soft-ring border border-[var(--glass-border)] relative overflow-hidden">
            <CardCornerLeaves />
            <div className="flex items-center justify-between gap-4 relative z-10">
              <div>
                <p className="text-sm font-semibold text-[var(--foreground)]">{viewModel.inviteLabel}</p>
                <p className="mt-1 text-xs text-[var(--eucalyptus)] font-medium">Máximo {viewModel.rsvp.maxGuests} asistentes</p>
              </div>
              <span className="rounded-full bg-[var(--eucalyptus)]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--eucalyptus)] flex items-center gap-1">
                <span className="text-xs">♥</span>
                <span>{viewModel.rsvp.status === "confirmed" ? "Confirmado" : viewModel.rsvp.status === "pending" ? "Pendiente" : viewModel.rsvp.status}</span>
              </span>
            </div>
          </div>

          <RsvpForm
            inviteCode={viewModel.inviteCode}
            preview={viewModel.preview}
            maxGuests={viewModel.rsvp.maxGuests}
            deadlineText={viewModel.rsvp.deadline}
            locked={viewModel.rsvp.locked || !viewModel.inviteCode}
            initialGuestNames={viewModel.rsvp.guestNames}
          />
        </section>

        {/* Contact Section */}
        <section className="w-full max-w-md sm:max-w-lg px-6 relative z-10">
          <SectionHeading eyebrow="Contacto" title="¿Tienes alguna duda?" description={viewModel.contact.text} />
          <a
            href={`https://wa.me/${viewModel.contactWhatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="mt-6 flex h-14 w-full items-center justify-center rounded-full bg-[var(--eucalyptus)] px-6 text-sm font-semibold uppercase tracking-widest text-white transition-all hover:bg-[var(--eucalyptus)]/90 active:scale-[0.98] shadow-sm relative z-10"
          >
            {viewModel.contact.cta}
          </a>
        </section>

        {/* Footer Section */}
        <footer className="w-full max-w-md sm:max-w-lg px-6 pt-4 text-center flex flex-col items-center gap-3 relative z-10">
          <div className="font-handwritten text-4xl text-[var(--eucalyptus)]">
            {viewModel.coupleNames[0]} & {viewModel.coupleNames[1]}
          </div>
          <div className="text-[0.7rem] uppercase tracking-[0.25em] text-[var(--foreground)] opacity-70">
            {viewModel.dateLabel.toUpperCase()}
          </div>
        </footer>
      </div>

      {viewModel.showMusic && viewModel.musicUrl && (
        <MusicPlayer url={viewModel.musicUrl} />
      )}
    </main>
  );
}
