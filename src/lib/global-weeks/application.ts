import type { Lead } from "@/lib/lead";
import {
  SLOT_STATUS_LABEL,
  globalWeeksEditions,
  globalWeeksPlaceConfirmation,
  slotById,
  slotsForDestination,
  type GlobalWeekDestinationId,
  type SlotStatus,
} from "@/data/globalWeeks";

export type DateFlexibility = "only_these_dates" | "also_other_dates" | "destination_interest";

export const FLEXIBILITY_LABEL: Record<DateFlexibility, string> = {
  only_these_dates: "Uniquement ces dates",
  also_other_dates: "Je suis aussi intéressé(e) par d’autres dates",
  destination_interest: "Intérêt pour la destination, dates bientôt annoncées",
};

export type CandidatureTarget =
  | { kind: "slot"; slotId: string }
  | { kind: "interest"; destinationId: GlobalWeekDestinationId };

export type GlobalWeekApplication = {
  prenom: string;
  nom: string;
  email: string;
  telephone?: string;
  etablissement: string;
  ville?: string;
  employeur: string;
  referentMobilite?: string;
  opco?: string;
  destinationId: GlobalWeekDestinationId;
  destinationLabel: string;
  slotId?: string;
  slotLabel?: string;
  startsOn?: string;
  endsOn?: string;
  slotStatus?: SlotStatus;
  dateFlexibility: DateFlexibility;
  note?: string;
  page: string;
  date: string;
};

export type GlobalWeekCrmRow = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  school: string | null;
  city: string | null;
  employer: string | null;
  mobility_contact: string | null;
  opco: string | null;
  destination_id: GlobalWeekDestinationId;
  destination_label: string;
  slot_id: string | null;
  slot_label: string | null;
  starts_on: string | null;
  ends_on: string | null;
  slot_status: SlotStatus | null;
  date_flexibility: DateFlexibility;
  note: string | null;
  consent: true;
  source: "candidature global weeks";
  page: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FLEX: DateFlexibility[] = ["only_these_dates", "also_other_dates", "destination_interest"];

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function optional(value: string, max: number): string | undefined {
  if (!value) return undefined;
  return value.slice(0, max);
}

export function parseGlobalWeekApplication(
  raw: Record<string, unknown>,
): { ok: true; application: GlobalWeekApplication } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const prenom = str(raw.prenom);
  const nom = str(raw.nom);
  const email = str(raw.email).toLowerCase();
  const etablissement = str(raw.etablissement);
  const employeur = str(raw.employeur);
  const destinationId = str(raw.destinationId) as GlobalWeekDestinationId;
  const slotId = str(raw.slotId);
  const flexibility = str(raw.dateFlexibility) as DateFlexibility;
  const note = str(raw.note);
  const alternance = raw.alternance === true || raw.alternance === "oui" || raw.alternance === "Oui";
  const rgpd = raw.rgpd === true || raw.rgpd === "true" || raw.rgpd === "on";

  if (!prenom) errors.push("Prénom requis");
  if (!nom) errors.push("Nom requis");
  if (!email || !EMAIL_RE.test(email)) errors.push("Email invalide");
  if (!etablissement) errors.push("CFA ou école requis");
  if (!employeur) errors.push("Employeur requis");
  if (!alternance) errors.push("Confirme que tu es en alternance");
  if (!rgpd) errors.push("Consentement requis");
  if (note.length > 2000) errors.push("Message trop long");
  if (prenom.length > 80 || nom.length > 80) errors.push("Nom trop long");

  const destination = globalWeeksEditions.find((edition) => edition.id === destinationId);
  if (!destination) errors.push("Choisis une destination");
  if (!FLEX.includes(flexibility)) errors.push("Indique comment ces dates te conviennent");

  const knownSlots = destination ? slotsForDestination(destination.id) : [];
  const slot = slotId ? slotById(slotId) : undefined;

  if (flexibility === "destination_interest") {
    if (knownSlots.length > 0) errors.push("Cette destination a des dates : choisis un créneau");
    if (slotId) errors.push("Un intérêt sans dates ne porte pas de créneau");
  } else if (flexibility === "only_these_dates" || flexibility === "also_other_dates") {
    if (!slot) errors.push("Ce créneau n’existe pas");
    else if (destination && slot.destinationId !== destination.id) errors.push("Ce créneau ne correspond pas à la destination");
  }

  if (errors.length || !destination || !FLEX.includes(flexibility)) return { ok: false, errors };

  const dated = flexibility !== "destination_interest" ? slot : undefined;

  return {
    ok: true,
    application: {
      prenom,
      nom,
      email,
      telephone: optional(str(raw.telephone), 40),
      etablissement,
      ville: optional(str(raw.ville), 120),
      employeur,
      referentMobilite: optional(str(raw.referentMobilite), 160),
      opco: optional(str(raw.opco), 120),
      destinationId: destination.id,
      destinationLabel: destination.city,
      slotId: dated?.id,
      slotLabel: dated?.label,
      startsOn: dated?.startsOn,
      endsOn: dated?.endsOn,
      slotStatus: dated?.status,
      dateFlexibility: flexibility,
      note: optional(note, 2000),
      page: str(raw.page) || "/global-weeks",
      date: str(raw.date) || new Date().toISOString(),
    },
  };
}

export function applicationToCrmRow(application: GlobalWeekApplication): GlobalWeekCrmRow {
  const interest = application.dateFlexibility === "destination_interest";
  return {
    first_name: application.prenom,
    last_name: application.nom,
    email: application.email,
    phone: application.telephone ?? null,
    school: application.etablissement,
    city: application.ville ?? null,
    employer: application.employeur,
    mobility_contact: application.referentMobilite ?? null,
    opco: application.opco ?? null,
    destination_id: application.destinationId,
    destination_label: application.destinationLabel,
    slot_id: interest ? null : application.slotId ?? null,
    slot_label: interest ? null : application.slotLabel ?? null,
    starts_on: interest ? null : application.startsOn ?? null,
    ends_on: interest ? null : application.endsOn ?? null,
    slot_status: interest ? null : application.slotStatus ?? null,
    date_flexibility: application.dateFlexibility,
    note: application.note ?? null,
    consent: true,
    source: "candidature global weeks",
    page: application.page,
  };
}

export function applicationToLead(application: GlobalWeekApplication): Lead {
  const interest = application.dateFlexibility === "destination_interest";
  const creneau = interest ? "Dates bientôt annoncées" : application.slotLabel;
  const flexibilite = FLEXIBILITY_LABEL[application.dateFlexibility];
  const statut = application.slotStatus ? SLOT_STATUS_LABEL[application.slotStatus] : undefined;
  const lines = [
    "CANDIDATURE GLOBAL WEEKS 2027",
    `Destination : ${application.destinationLabel}`,
    interest
      ? "Créneau : aucun. Dates bientôt annoncées."
      : `Créneau : ${application.slotLabel} (${application.slotId}). Statut du créneau : ${statut}.`,
    `Flexibilité : ${flexibilite}.`,
    `Alternance : oui. OPCO : ${application.opco || "non renseigné"}.`,
    `Ville : ${application.ville || "non renseignée"}. Employeur : ${application.employeur}. Référent mobilité : ${application.referentMobilite || "non renseigné"}.`,
    application.note ? `Message : ${application.note}` : "",
    globalWeeksPlaceConfirmation,
  ].filter(Boolean);

  return {
    prenom: application.prenom,
    nom: application.nom,
    email: application.email,
    telephone: application.telephone,
    etablissement: application.etablissement,
    profil: "Alternant",
    objet: "Demande de programme",
    destination: application.destinationLabel,
    message: lines.join("\n"),
    rgpd: true,
    source: "candidature global weeks",
    page: application.page,
    date: application.date,
    creneau,
    flexibiliteDates: flexibilite,
  };
}

/** Champs renvoyés au navigateur : pas de coordonnées. */
export function applicationPublicView(row: GlobalWeekCrmRow) {
  return {
    destinationId: row.destination_id,
    destinationLabel: row.destination_label,
    slotId: row.slot_id,
    slotLabel: row.slot_label,
    slotStatus: row.slot_status,
    dateFlexibility: row.date_flexibility,
  };
}
