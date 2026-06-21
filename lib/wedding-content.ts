export type StoryItem = {
  title: string;
  description: string;
};

export type AgendaItem = {
  time: string;
  label: string;
};

export const weddingContent = {
  inviteLabel: "Familia Hernandez",
  dateLabel: "14 Feb 2027",
  coupleNames: ["Axel", "Axel"],
  welcomeMessage:
    "Nos encantaria compartir este momento tan especial contigo en una celebracion pensada para recordar toda la vida.",
  inviteSummary: "Una noche en jardin, cena y fiesta bajo las estrellas.",
  countdownDays: "248 dias",
  countdownTime: "18:42:16",
  storyItems: [
    {
      title: "Nos conocimos",
      description:
        "Una casualidad bonita se convirtio en el inicio de una historia que hoy queremos celebrar contigo.",
    },
    {
      title: "Nuestra promesa",
      description:
        "Entre viajes, comidas largas y conversaciones eternas, fuimos construyendo un hogar compartido.",
    },
    {
      title: "Nuestro gran dia",
      description:
        "Queremos vivir este momento rodeados de las personas que mas queremos, y tu eres una de ellas.",
    },
  ] satisfies StoryItem[],
  agendaItems: [
    { time: "4:00 PM", label: "Ceremonia" },
    { time: "6:00 PM", label: "Recepcion" },
    { time: "7:00 PM", label: "Cena" },
    { time: "8:00 PM", label: "Primer baile" },
    { time: "9:00 PM", label: "Fiesta" },
  ] satisfies AgendaItem[],
  ceremony: {
    name: "Parroquia San Miguel",
    time: "4:00 PM",
    address: "Av. de los Olivos 120, Queretaro",
    cta: "Abrir en Google Maps",
  },
  reception: {
    name: "Jardin Casa Eucalipto",
    time: "6:00 PM",
    address: "Camino Real 84, Queretaro",
    cta: "Ver ubicacion",
  },
  dressCode: {
    title: "Formal romantico",
    description:
      "Tonos suaves, telas ligeras y una noche pensada para sentirse elegante sin perder frescura.",
    adultsOnlyMessage:
      "Evento exclusivo para adultos. Gracias por acompa\u00f1arnos en una celebracion intima pensada para disfrutar con calma cada momento.",
  },
  rsvp: {
    maxGuests: 5,
    deadline: "14 de enero de 2027",
    status: "Pendiente",
  },
  contact: {
    text: "Podras escribirnos directamente por WhatsApp para cualquier detalle o duda.",
    cta: "Contactar por WhatsApp",
  },
} as const;

export const adminChecklist = [
  { label: "Ceremonia configurada", complete: true },
  { label: "Recepcion configurada", complete: true },
  { label: "Video pendiente", complete: false },
  { label: "Historia incompleta", complete: false },
  { label: "Codigo de vestimenta pendiente", complete: false },
  { label: "Compartir Open Graph pendiente", complete: false },
] as const;

export const adminMetrics = [
  { label: "Invitaciones", value: "124" },
  { label: "Confirmadas", value: "36" },
  { label: "Pendientes", value: "88" },
  { label: "Lugares totales", value: "310" },
  { label: "Personas confirmadas", value: "142" },
  { label: "Pendientes por confirmar", value: "168" },
  { label: "Avance RSVP", value: "45%" },
] as const;