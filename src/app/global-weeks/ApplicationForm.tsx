"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  SLOT_STATUS_LABEL,
  calendarDestinations,
  globalWeeksConsentText,
  globalWeeksOpcos,
  globalWeeksPlaceConfirmation,
  slotById,
} from "@/data/globalWeeks";
import { FLEXIBILITY_LABEL, type CandidatureTarget, type DateFlexibility } from "@/lib/global-weeks/application";
import KitDownloads from "./KitDownloads";
import styles from "./global-weeks.module.css";

type PublicView = {
  destinationId: string;
  destinationLabel: string;
  slotId: string | null;
  slotLabel: string | null;
  slotStatus: string | null;
  dateFlexibility: DateFlexibility;
};

function targetKey(target: CandidatureTarget | null): string {
  if (!target) return "";
  return target.kind === "slot" ? `slot:${target.slotId}` : `interest:${target.destinationId}`;
}

function targetFromKey(value: string): CandidatureTarget | null {
  if (value.startsWith("slot:")) return { kind: "slot", slotId: value.slice(5) };
  if (value.startsWith("interest:")) {
    const destinationId = value.slice(9);
    if (destinationId === "seville" || destinationId === "montreal" || destinationId === "londres" || destinationId === "new-york") {
      return { kind: "interest", destinationId };
    }
  }
  return null;
}

export default function ApplicationForm({
  target,
  onTargetChange,
}: {
  target: CandidatureTarget | null;
  onTargetChange: (target: CandidatureTarget) => void;
}) {
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [school, setSchool] = useState("");
  const [ville, setVille] = useState("");
  const [employer, setEmployer] = useState("");
  const [referent, setReferent] = useState("");
  const [opco, setOpco] = useState("");
  const [note, setNote] = useState("");
  const [alternance, setAlternance] = useState(false);
  const [consent, setConsent] = useState(false);
  const [company, setCompany] = useState("");
  const [flexibility, setFlexibility] = useState<"" | "only_these_dates" | "also_other_dates">("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<PublicView | null>(null);
  const [delivery, setDelivery] = useState("");

  const slot = target?.kind === "slot" ? slotById(target.slotId) : undefined;
  const destinations = calendarDestinations();
  const selectedLabel = slot?.label ?? (target?.kind === "interest"
    ? destinations.find((item) => item.id === target.destinationId)?.city
    : "");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!target) {
      setError("Choisis un créneau ou une destination dans le calendrier.");
      return;
    }
    if (target.kind === "slot" && !flexibility) {
      setError("Indique si tu veux uniquement ces dates, ou aussi d’autres.");
      return;
    }
    if (!alternance || !consent || !prenom || !nom || !email || !school || !employer) {
      setError("Complète les champs indiqués, confirme ton alternance et ton consentement.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/global-weeks/candidature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prenom,
          nom,
          email,
          telephone,
          etablissement: school,
          ville,
          employeur: employer,
          referentMobilite: referent,
          opco,
          alternance: true,
          destinationId: slot?.destinationId ?? (target.kind === "interest" ? target.destinationId : ""),
          slotId: target.kind === "slot" ? target.slotId : "",
          dateFlexibility: target.kind === "interest" ? "destination_interest" : flexibility,
          note,
          rgpd: consent,
          company,
          page: "/global-weeks",
        }),
      });
      const payload = await response.json().catch(() => null) as { error?: string; details?: string[]; delivery?: string; application?: PublicView } | null;
      if (!response.ok) throw new Error(payload?.details?.[0] || payload?.error || "envoi");
      setDelivery(payload?.delivery || "recorded");
      setDone(payload?.application ?? {
        destinationId: slot?.destinationId ?? (target.kind === "interest" ? target.destinationId : ""),
        destinationLabel: selectedLabel || "",
        slotId: slot?.id ?? null,
        slotLabel: slot?.label ?? null,
        slotStatus: slot?.status ?? null,
        dateFlexibility: target.kind === "interest" ? "destination_interest" : flexibility || "only_these_dates",
      });
    } catch (caught) {
      setError(caught instanceof Error && caught.message !== "envoi"
        ? caught.message
        : "Une erreur est survenue. Réessaie, ou écris-nous à info@amipanorama.com.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="candidature" className={styles.application} aria-labelledby="candidature-title">
      <div className={styles.wrap}>
        <div className={styles.applicationCard}>
          <div className={styles.eyebrow}>Candidature</div>
          <h2 id="candidature-title">Postuler à <em>Global Weeks.</em></h2>
          <p className={styles.applicationLead}>{globalWeeksPlaceConfirmation} Envoyer ce formulaire ne réserve pas la place.</p>
          {done ? (
            <div
              className={styles.outcome}
              data-delivery={delivery}
              data-destination={done.destinationId}
              data-slot={done.slotId ?? ""}
              data-flexibility={done.dateFlexibility}
            >
              <h3>{prenom ? `${prenom}, ta candidature est envoyée.` : "Ta candidature est envoyée."}</h3>
              <p>
                AMI Panorama a bien reçu ta demande
                {done.slotLabel ? ` pour ${done.slotLabel}` : done.destinationLabel ? ` pour ${done.destinationLabel}` : ""}.
                {" "}{FLEXIBILITY_LABEL[done.dateFlexibility]}.
              </p>
              <p>{globalWeeksPlaceConfirmation}</p>
              <KitDownloads personal={{ prenom, nom, school, employer, opco }} prominent />
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <label className={styles.fieldLabel}>
                Créneau ou destination
                <select
                  value={targetKey(target)}
                  onChange={(event) => {
                    const next = targetFromKey(event.target.value);
                    if (next) onTargetChange(next);
                  }}
                >
                  <option value="">Choisis dans la liste</option>
                  {destinations.flatMap((destination) => (
                    destination.slots.length > 0
                      ? destination.slots.map((item) => (
                        <option key={item.id} value={`slot:${item.id}`}>{destination.city}, {item.label}</option>
                      ))
                      : [<option key={destination.id} value={`interest:${destination.id}`}>{destination.city}, dates bientôt annoncées</option>]
                  ))}
                </select>
              </label>

              {slot && (
                <div className={styles.selectedSlot}>
                  <strong>{slot.label}</strong>
                  <span className={`${styles.pill} ${slot.status === "ouvert" ? styles.pillOpen : slot.status === "bientot_complet" ? styles.pillSoon : styles.pillFull}`}>{SLOT_STATUS_LABEL[slot.status]}</span>
                  {slot.status === "complet" && <p>Ce créneau est complet. Ta candidature rejoint la liste d’attente.</p>}
                </div>
              )}

              {target?.kind === "interest" && (
                <p className={styles.fieldHelp}>Les dates de cette destination ne sont pas encore annoncées. Ta candidature enregistre ton intérêt, sans créneau.</p>
              )}

              {target?.kind === "slot" && (
                <fieldset className={styles.flexibility}>
                  <legend>Ces dates te conviennent comment ?</legend>
                  <label>
                    <input type="radio" name="flexibilite" checked={flexibility === "only_these_dates"} onChange={() => setFlexibility("only_these_dates")} />
                    <span>Uniquement ces dates</span>
                  </label>
                  <label>
                    <input type="radio" name="flexibilite" checked={flexibility === "also_other_dates"} onChange={() => setFlexibility("also_other_dates")} />
                    <span>Je suis aussi intéressé(e) par d’autres dates</span>
                  </label>
                  <p>La deuxième option couvre un créneau complet, ou des dates qui ne te conviennent pas entièrement.</p>
                </fieldset>
              )}

              <div className={styles.fieldsTwo}>
                <label className={styles.fieldLabel}>Prénom *<input value={prenom} onChange={(event) => setPrenom(event.target.value)} autoComplete="given-name" required /></label>
                <label className={styles.fieldLabel}>Nom *<input value={nom} onChange={(event) => setNom(event.target.value)} autoComplete="family-name" required /></label>
              </div>
              <div className={styles.fieldsTwo}>
                <label className={styles.fieldLabel}>Email *<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></label>
                <label className={styles.fieldLabel}>Téléphone<input type="tel" value={telephone} onChange={(event) => setTelephone(event.target.value)} autoComplete="tel" /></label>
              </div>
              <div className={styles.fieldsTwo}>
                <label className={styles.fieldLabel}>CFA ou école *<input value={school} onChange={(event) => setSchool(event.target.value)} autoComplete="organization" required /></label>
                <label className={styles.fieldLabel}>Ville<input value={ville} onChange={(event) => setVille(event.target.value)} autoComplete="address-level2" /></label>
              </div>
              <label className={styles.fieldLabel}>Employeur *<input value={employer} onChange={(event) => setEmployer(event.target.value)} autoComplete="organization" required /></label>
              <label className={styles.fieldLabel}>
                Ton OPCO, si tu le connais
                <select value={opco} onChange={(event) => setOpco(event.target.value)}>
                  <option value="">Je ne le sais pas encore</option>
                  {globalWeeksOpcos.map((item) => <option key={item}>{item}</option>)}
                </select>
                <small>L’OPCO est en général lié à ton employeur. Tu peux demander à tes RH, ton manager ou ton référent mobilité.</small>
              </label>
              <label className={styles.fieldLabel}>Référent mobilité <span>si tu le connais</span><input value={referent} onChange={(event) => setReferent(event.target.value)} /></label>
              <label className={styles.fieldLabel}>Un message <span>facultatif</span><textarea value={note} onChange={(event) => setNote(event.target.value)} rows={3} maxLength={2000} /></label>
              <label className={styles.consent}><input type="checkbox" checked={alternance} onChange={(event) => setAlternance(event.target.checked)} /><span>Je suis en alternance.</span></label>
              <label className={styles.consent}><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>{globalWeeksConsentText} <Link href="/politique-de-confidentialite">Politique de confidentialité</Link>.</span></label>
              <label className={styles.honeypot} aria-hidden="true">Entreprise<input tabIndex={-1} autoComplete="off" value={company} onChange={(event) => setCompany(event.target.value)} /></label>
              {error && <p className={styles.formError} role="alert">{error}</p>}
              <div className={styles.formActions}>
                <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? "Envoi en cours…" : "Envoyer ma candidature"}</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
