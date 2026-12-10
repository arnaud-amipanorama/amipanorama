"use client";

import Image from "next/image";
import {
  SLOT_STATUS_LABEL,
  calendarDestinations,
  globalWeeksPlaceConfirmation,
  type SlotStatus,
} from "@/data/globalWeeks";
import type { CandidatureTarget } from "@/lib/global-weeks/application";
import styles from "./global-weeks.module.css";

function ArrowIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path d="M2 7.5h11M8 2.5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StatusPill({ status }: { status: SlotStatus }) {
  const tone = status === "ouvert" ? styles.pillOpen : status === "bientot_complet" ? styles.pillSoon : styles.pillFull;
  return <span className={`${styles.pill} ${tone}`}>{SLOT_STATUS_LABEL[status]}</span>;
}

export default function Calendar2027({ onChoose }: { onChoose: (target: CandidatureTarget) => void }) {
  const destinations = calendarDestinations();

  return (
    <section id="calendrier" className={styles.calendar} aria-labelledby="calendrier-title">
      <div className={styles.wrap}>
        <div className={styles.sectionIntro}>
          <div className="section-label">Calendrier 2027</div>
          <h2 id="calendrier-title">Choisis les dates <em>qui te conviennent.</em></h2>
          <p>
            Les créneaux ouverts sont affichés du plus proche au plus lointain. Pour New York, les dates seront annoncées ici : tu peux déjà dire que tu es intéressé(e). {globalWeeksPlaceConfirmation}
          </p>
        </div>
        <div className={styles.calendarGrid}>
          {destinations.map((destination) => (
            <article className={styles.destinationCard} key={destination.cardKey}>
              <div className={styles.calendarPhoto}>
                <Image src={destination.image} alt={`Séjour AMI Panorama à ${destination.city}`} fill sizes="(max-width: 700px) 100vw, 50vw" />
              </div>
              <div className={styles.calendarBody}>
                <p className={styles.calendarCountry}>{destination.flag} {destination.country}</p>
                <h3>{destination.city}</h3>
                <p>{destination.angle}</p>
                {destination.slots.length === 0 ? (
                  <div className={styles.slotRow}>
                    <div>
                      <strong>Dates bientôt annoncées</strong>
                      <span>Pas de créneau à choisir pour l’instant.</span>
                    </div>
                    <button
                      type="button"
                      className={styles.slotButton}
                      onClick={() => onChoose({ kind: "interest", destinationId: destination.id })}
                    >
                      Je suis intéressé(e) <ArrowIcon />
                    </button>
                  </div>
                ) : (
                  <ul className={styles.slotList}>
                    {destination.slots.map((slot) => (
                      <li className={styles.slotRow} key={slot.id}>
                        <div>
                          <strong>{slot.label}</strong>
                          <StatusPill status={slot.status} />
                        </div>
                        <button
                          type="button"
                          className={`${styles.slotButton} ${styles.slotButtonPrimary}`}
                          onClick={() => onChoose({ kind: "slot", slotId: slot.id })}
                        >
                          {slot.status === "complet" ? "Liste d’attente" : "Postuler"} <ArrowIcon />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
