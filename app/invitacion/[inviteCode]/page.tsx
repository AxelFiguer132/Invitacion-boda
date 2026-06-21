import type { Metadata } from "next";

import { GuestInvitationView } from "@/components/public/guest-invitation-view";
import { getPublicInvitationByCode } from "@/lib/invitation/rpc";

type Params = {
  inviteCode: string;
};

type SearchParams = {
  preview?: string;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { inviteCode } = await params;
  const { data } = await getPublicInvitationByCode(inviteCode, false);

  const coupleNames = data?.event?.couple_names ?? "Invitacion de boda";
  const inviteLabel = data?.invitation?.visible_name ?? "Invitado";
  const title = `${coupleNames} | ${inviteLabel}`;
  const description =
    data?.settings?.share_description ??
    data?.hero?.welcome_message ??
    "Te compartimos nuestra invitacion digital.";

  const image = data?.settings?.share_image_path ?? data?.hero?.hero_image_path ?? undefined;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "es_MX",
      url: `/invitacion/${inviteCode}`,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function InvitationByCodePage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams?: Promise<SearchParams>;
}) {
  const { inviteCode } = await params;
  const query = (await searchParams) ?? {};

  return (
    <GuestInvitationView
      inviteCode={inviteCode}
      preview={query.preview === "1" || query.preview === "true"}
    />
  );
}
