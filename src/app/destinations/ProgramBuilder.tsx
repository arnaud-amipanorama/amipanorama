"use client";
import { useId, useState } from "react";
import Link from "next/link";
import {
  CUSTOM_LABEL, DESTINATION_PROGRAMS, HALIFAX_PRICE, PRESETS, PROGRAM_NOTICE,
  findModule, requestHref, type PresetId,
} from "@/data/programs";
import styles from "./programs.module.css";

export default function ProgramBuilder({ city }: { city: string }) {
  const config = DESTINATION_PROGRAMS[city];
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<PresetId>("classique");
  const [days, setDays] = useState<string[]>([...PRESETS[0].days]);
  const [certificate, setCertificate] = useState(false);
  if (!config) return null;

  const hasMasterclass = days.includes("masterclass");
  const withCertificate = config.halifax && hasMasterclass && certificate;

  const choose = (id: PresetId) => {
    setPreset(id);
    const found = PRESETS.find((p) => p.id === id);
    if (found) setDays([...found.days]);
  };
  const setDay = (index: number, id: string) => {
    setDays((current) => current.map((d, i) => (i === index ? id : d)));
    setPreset("sur-mesure");
  };

  const option = (m: { id: string; label: string }) => (
    <option key={m.id} value={m.id}>{m.label}</option>
  );

  return (
    <div className={styles.block}>
      <h2 className={styles.heading}>
        <button type="button" className={styles.toggle} aria-expanded={open} aria-controls={`${uid}-panel`} onClick={() => setOpen(!open)}>
          Programmes pédagogiques &amp; Sur-mesure
          <span className={styles.srOnly}> à {city}</span>
        </button>
      </h2>

      {open && (
        <div id={`${uid}-panel`} className={styles.panel}>
          <fieldset className={styles.presets}>
            <legend className={styles.legend}>Choisissez une base, puis ajustez chaque journée</legend>
            {[...PRESETS, { id: "sur-mesure" as const, label: CUSTOM_LABEL }].map((p) => (
              <label key={p.id} className={styles.pill}>
                <input type="radio" name={`${uid}-preset`} checked={preset === p.id} onChange={() => choose(p.id)} />
                <span>{p.label}</span>
              </label>
            ))}
          </fieldset>

          {preset === "classique" && (
            <fieldset className={styles.variant}>
              <legend>Jour 5 du Classique :</legend>
              {[["visite", "Visite professionnelle"], ["masterclass", "Masterclass négociation"]].map(([id, label]) => (
                <label key={id}>
                  <input type="radio" name={`${uid}-day5`} checked={days[4] === id} onChange={() => setDays([...days.slice(0, 4), id])} />
                  {label}
                </label>
              ))}
            </fieldset>
          )}

          <ol className={styles.week}>
            {days.map((id, i) => (
              <li key={i} className={styles.day}>
                <label htmlFor={`${uid}-day${i}`}>Jour {i + 1}</label>
                <div className={styles.dayBody}>
                  <select id={`${uid}-day${i}`} value={id} onChange={(e) => setDay(i, e.target.value)}>
                    {config.modules.filter((m) => !m.sector).map(option)}
                    <optgroup label="Atelier ou visite sectorielle">
                      {config.modules.filter((m) => m.sector).map(option)}
                    </optgroup>
                  </select>
                  {/* key : rejoue le fondu quand le module change */}
                  <p key={id}>{findModule(config, id)?.description}</p>
                </div>
              </li>
            ))}
          </ol>

          {config.halifax && (
            <div className={styles.certificate}>
              {hasMasterclass ? (
                <label>
                  <input type="checkbox" checked={certificate} onChange={(e) => setCertificate(e.target.checked)} />
                  Ajouter le certificat Halifax (option payante)
                </label>
              ) : (
                <p>Le certificat Halifax se choisit avec une journée de Masterclass négociation.</p>
              )}
              <p aria-live="polite">
                <strong>Certificat Halifax {withCertificate ? "inclus" : "non inclus"}.</strong>{" "}
                Option : {HALIFAX_PRICE}.
              </p>
            </div>
          )}

          <p className={styles.notice}>{PROGRAM_NOTICE}</p>
          <Link className={`btn-primary ${styles.cta}`} href={requestHref(city, preset, days, withCertificate)}>
            Demander ce programme
          </Link>
        </div>
      )}
    </div>
  );
}
