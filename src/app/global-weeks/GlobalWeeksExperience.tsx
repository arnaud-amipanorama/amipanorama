"use client";

import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  fundingExamplePhrase,
  globalWeeksFaq,
  globalWeeksFunding,
  globalWeeksFundingSentence,
  globalWeeksPlaceConfirmation,
} from "@/data/globalWeeks";
import type { CandidatureTarget } from "@/lib/global-weeks/application";
import { PUBLIC_SIMULATOR_PATH } from "@/lib/global-weeks/public-path";
import ApplicationForm from "./ApplicationForm";
import Calendar2027 from "./Calendar2027";
import KitDownloads from "./KitDownloads";
import styles from "./global-weeks.module.css";

const heroImageCommon = { alt: "", sizes: "(max-width: 700px) 100vw, 44vw" };
const { props: { srcSet: heroDesktopSrcSet } } = getImageProps({
  ...heroImageCommon,
  width: 1600,
  height: 1200,
  quality: 75,
  src: "/Assets/groups/seville-group.jpg",
});
const { props: { srcSet: heroMobileSrcSet, ...heroMobileImageProps } } = getImageProps({
  ...heroImageCommon,
  width: 1400,
  height: 1750,
  quality: 70,
  src: "/Assets/groups/newyork-bridge.jpg",
});

function ArrowIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path d="M2 7.5h11M8 2.5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m5 12 4.2 4.2L19.5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Icon({ name }: { name: "spark" | "book" | "users" | "route" | "shield" | "briefcase" }) {
  const paths = {
    spark: <path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z" />,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z" /><path d="M4 18h16" /></>,
    users: <><circle cx="9" cy="8" r="3" /><path d="M3.5 20v-1.2A4.8 4.8 0 0 1 8.3 14h1.4a4.8 4.8 0 0 1 4.8 4.8V20" /><path d="M16 5.5a3 3 0 0 1 0 5.6M19 20v-1.2a4.8 4.8 0 0 0-2.6-4.3" /></>,
    route: <><circle cx="6" cy="18" r="2.2" /><circle cx="18" cy="6" r="2.2" /><path d="M8 17c2.5-1.2 1.4-5.4 4-6.7 1.6-.8 2.7-.1 4.1-2.4" /></>,
    shield: <><path d="M12 3 20 6v5.6c0 4.8-3.3 7.8-8 9.4-4.7-1.6-8-4.6-8-9.4V6l8-3Z" /><path d="m8.6 12.1 2.2 2.2 4.7-4.7" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7M3 12h18M10 12v2h4v-2" /></>,
  };
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function track(event: string, detail: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("ami:global-weeks", { detail: { event, ...detail } }));
  const dataLayer = (window as Window & { dataLayer?: Record<string, unknown>[] }).dataLayer;
  dataLayer?.push({ event: `global_weeks_${event}`, ...detail });
}

export default function GlobalWeeksExperience() {
  const [target, setTarget] = useState<CandidatureTarget | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [kitOpen, setKitOpen] = useState(false);

  const scrollToCalendar = () => {
    document.getElementById("calendrier")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const choose = (next: CandidatureTarget) => {
    setTarget(next);
    document.getElementById("candidature")?.scrollIntoView({ behavior: "smooth", block: "start" });
    track("cta_apply_click", next);
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="global-weeks-title">
        <div className={styles.heroMap} aria-hidden="true">
          <span className={styles.mapDotOne} /><span className={styles.mapDotTwo} /><span className={styles.mapRoute} />
        </div>
        <div className={styles.heroVisual} aria-hidden="true">
          <div className={styles.heroPhotoMain}>
            <picture>
              <source media="(max-width: 700px)" srcSet={heroMobileSrcSet} />
              <source media="(min-width: 701px)" srcSet={heroDesktopSrcSet} />
              <img {...heroMobileImageProps} alt="" className={styles.heroShot} />
            </picture>
          </div>
          <div className={styles.heroPhotoSmall}><Image src="/Assets/groups/montreal-sunset.jpg" alt="" fill sizes="(max-width: 760px) 38vw, 18vw" /></div>
          <div className={styles.heroStamp}>AMI<br />PANORAMA</div>
          <div className={styles.heroCoordinates}>45°30′N&nbsp;&nbsp;·&nbsp;&nbsp;37°23′N</div>
        </div>
        <div className={styles.wrap}>
          <div className={styles.heroContent}>
            <div className={`${styles.eyebrow} ${styles.eyebrowLight}`}>Global Weeks by AMI Panorama</div>
            <p className={styles.fundingBadge}>{globalWeeksFunding.badge}</p>
            <h1 id="global-weeks-title">Ton école ne propose pas de mobilité internationale&nbsp;? <em>Pars quand même.</em></h1>
            <p className={styles.heroLead}>
              Rejoins une semaine avec d’autres alternants. {globalWeeksFundingSentence} Il peut rester un reste à charge, par exemple {fundingExamplePhrase()}. AMI Panorama monte le dossier avec toi.
            </p>
            <div className={styles.heroActions}>
              <button type="button" className="btn-primary" onClick={scrollToCalendar}>Voir les dates 2027 <ArrowIcon /></button>
              <a className="btn-ghost-light" href="#financement">Comprendre le financement <ArrowIcon /></a>
            </div>
            <ul className={styles.heroTrust}>
              <li className={styles.heroTrustItem}>Candidature individuelle</li>
              <li className={styles.heroTrustItem}>Dates 2027</li>
              <li className={styles.heroTrustItem}>Dossier avec ton CFA et ton employeur</li>
            </ul>
          </div>
        </div>
      </section>

      <nav className={styles.subnav} aria-label="Navigation Global Weeks">
        <div className={styles.subnavInner}>
          <a href="#calendrier">Calendrier</a>
          <a href="#candidature">Candidature</a>
          <a href="#financement">Financement</a>
          <a href="#experience">L’expérience</a>
          <a href="#comment-ca-marche">Comment ça marche</a>
          <a href="#faq">FAQ</a>
          <a href={PUBLIC_SIMULATOR_PATH}>Simulateur</a>
          <button type="button" onClick={scrollToCalendar}>Postuler <ArrowIcon /></button>
        </div>
      </nav>

      <Calendar2027 onChoose={choose} />
      <ApplicationForm target={target} onTargetChange={setTarget} />
      <FundingSection onChooseDates={scrollToCalendar} />

      <section className={styles.reassurance} aria-label="Les engagements Global Weeks">
        <div className={styles.wrap}>
          <div className={styles.reassuranceGrid}>
            {[
              ["spark", "Pensé pour les alternants", "Un départ individuel, une vraie cohorte."],
              ["book", "Une mobilité pédagogique encadrée", "Programme, cadre et accompagnement sur place."],
              ["users", "Des groupes multi-écoles", "Des rencontres au-delà de ta promotion."],
              ["route", "Un dossier guidé", "Avec ton référent mobilité et ton employeur."],
            ].map(([icon, title, text]) => (
              <div className={styles.reassuranceItem} key={title}>
                <Icon name={icon as "spark"} />
                <div><strong>{title}</strong><span>{text}</span></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="experience" className={styles.experience}>
        <div className={styles.wrap}>
          <div className={styles.sectionIntro}>
            <div className="section-label">L’expérience Global Weeks</div>
            <h2>Une semaine qui peut <em>changer ton parcours.</em></h2>
            <p>Ce n’est pas une parenthèse touristique. C’est une expérience internationale conçue pour te faire apprendre, rencontrer et revenir avec une histoire professionnelle qui t’appartient.</p>
          </div>
          <div className={styles.experienceGrid}>
            <article className={styles.experienceFeature}>
              <Image src="/Assets/groups/newyork-pano.jpg" alt="Un groupe AMI Panorama à New York" fill sizes="(max-width: 760px) 100vw, 52vw" />
              <div><span>Une cohorte, plusieurs horizons</span><strong>Partir ensemble. Voir plus loin.</strong></div>
            </article>
            <div className={styles.pillarList}>
              {[
                ["01", "Apprendre dans un autre contexte", "Sortir du cadre habituel pour observer, questionner et prendre confiance."],
                ["02", "Découvrir un écosystème professionnel", "Relier ce que tu étudies à d’autres pratiques, métiers et environnements."],
                ["03", "Rencontrer une nouvelle cohorte", "Croiser des alternants, formations, secteurs et entreprises différents."],
                ["04", "Revenir avec quelque chose à raconter", "Une expérience valorisable, des souvenirs et un réseau qui restent."],
              ].map(([number, title, text]) => (
                <article key={number} className={styles.pillar}><span>{number}</span><div><h3>{title}</h3><p>{text}</p></div></article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="comment-ca-marche" className={styles.how}>
        <div className={styles.wrap}>
          <div className={styles.sectionIntro}>
            <div className="section-label">Comment ça marche</div>
            <h2>Simple devant. <em>Rigoureux derrière.</em></h2>
            <p>Tu n’as pas besoin de maîtriser toute l’administration avant de postuler. Tu choisis tes dates, puis le dossier avance avec toi.</p>
          </div>
          <ol className={styles.steps}>
            {[
              "Tu choisis un créneau, ou une destination dont les dates arrivent",
              "Tu envoies ta candidature, avec ta flexibilité sur les dates",
              "Tu reçois le kit à transmettre à ton référent mobilité",
              "Ton CFA et ton employeur avancent le dossier avec toi",
              "Ta place est confirmée quand le groupe est maintenu, puis tu pars",
            ].map((text, index) => <li key={text}><span>0{index + 1}</span><p>{text}</p></li>)}
          </ol>
          <div className={styles.howNote}>
            <Icon name="shield" />
            <p><strong>À retenir :</strong> {globalWeeksPlaceConfirmation} AMI Panorama monte le dossier avec toi.</p>
          </div>
        </div>
      </section>

      <section id="dossier" className={styles.dossier}>
        <div className={styles.wrap}>
          <div className={styles.dossierGrid}>
            <div className={styles.dossierCopy}>
              <div className={styles.eyebrow}>Le dossier, sans le stress</div>
              <h2>On te guide. Tu ne dois pas tout <em>comprendre seul.</em></h2>
              <p>Une Global Week se prépare avec ton CFA, ton employeur et les bons documents. AMI Panorama rend le parcours clair, étape par étape.</p>
              <ul>
                {[
                  "Une convention de mobilité qui cadre le séjour",
                  "Une charte d’engagement étudiant",
                  "Le dossier avancé avec le CFA et l’employeur",
                  "Un financement selon le forfait de ton OPCO, avec parfois un reste à charge",
                  "Les formalités de voyage selon la destination",
                ].map((item) => <li key={item}><CheckIcon />{item}</li>)}
              </ul>
            </div>
            <aside className={styles.dossierPanel}>
              <div className={styles.dossierPanelIcon}><Icon name="route" /></div>
              <h3>Le rôle d’AMI Panorama</h3>
              <p>Nous fournissons un parcours clair, préparons un kit pour ton référent, centralisons les informations utiles et t’accompagnons avant le départ.</p>
              <div className={styles.transparent}>
                <strong>Bon à savoir</strong>
                <p>Il peut rester un reste à charge, par exemple {fundingExamplePhrase()}. AMI Panorama monte le dossier avec toi.</p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className={styles.referrer}>
        <div className={styles.wrap}>
          <div className={styles.referrerGrid}>
            <div>
              <div className={styles.eyebrow}>Pour ton référent mobilité</div>
              <h2>Tu n’as pas besoin de le convaincre <em>tout seul.</em></h2>
              <p>Une demande structurée, un contexte clair et un interlocuteur AMI Panorama : le kit référent est pensé pour faciliter la discussion, pas pour la lui déléguer.</p>
              <div className={styles.kitActions}>
                <button className="btn-ghost-light" type="button" onClick={() => { setKitOpen(true); track("kit_referrer_open"); }}>Voir les téléchargements <ArrowIcon /></button>
                <Link className="btn-ghost-light" href={PUBLIC_SIMULATOR_PATH}>Estimer mon séjour <ArrowIcon /></Link>
              </div>
            </div>
            <div className={styles.kitPreview}>
              <span>GLOBAL WEEKS</span>
              <h3>Kit référent mobilité</h3>
              <ul>
                <li><CheckIcon />Résumé du séjour et objectifs pédagogiques</li>
                <li><CheckIcon />Rôle attendu de l’établissement</li>
                <li><CheckIcon />Contacts AMI Panorama et check-list de documents</li>
                <li><CheckIcon />Lien vers le simulateur public</li>
              </ul>
              <KitDownloads />
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className={styles.faq}>
        <div className={styles.wrap}>
          <div className={styles.sectionSplit}>
            <div>
              <div className="section-label">Les questions qu’on se pose</div>
              <h2>Tout comprendre, <em>sans jargon.</em></h2>
            </div>
            <p>Une réponse manque ? Tu peux postuler quand même, ou écrire à info@amipanorama.com.</p>
          </div>
          <div className={styles.faqList}>
            {globalWeeksFaq.map((item, index) => (
              <article className={styles.faqItem} key={item.question}>
                <button type="button" aria-expanded={openFaq === index} onClick={() => setOpenFaq((current) => current === index ? null : index)}>
                  <span>{item.question}</span>
                  <i>{openFaq === index ? "−" : "+"}</i>
                </button>
                {openFaq === index && <p>{item.answer}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.finalCta}>
        <div className={styles.wrap}>
          <div>
            <div className={styles.eyebrow}>Global Weeks by AMI Panorama</div>
            <h2>Ton projet international peut <em>commencer aujourd’hui.</em></h2>
            <p>Choisis un créneau Montréal, ou dis-nous la destination qui t’intéresse. AMI Panorama monte le dossier avec toi.</p>
            <div className={styles.finalActions}>
              <button type="button" className="btn-primary" onClick={scrollToCalendar}>Voir les dates 2027 <ArrowIcon /></button>
              <button type="button" className="btn-ghost-light" onClick={() => setKitOpen(true)}>Parler de Global Weeks à mon référent <ArrowIcon /></button>
            </div>
          </div>
        </div>
      </section>

      <button className={styles.mobileSticky} type="button" onClick={scrollToCalendar}>
        <span>Voir les dates 2027</span>
      </button>

      {kitOpen && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={() => setKitOpen(false)}>
          <section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="kit-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className={styles.modalClose} type="button" aria-label="Fermer" onClick={() => setKitOpen(false)}>×</button>
            <div className={styles.eyebrow}>Kit référent mobilité</div>
            <h2 id="kit-title">Un dossier conçu pour <em>faire gagner du temps.</em></h2>
            <p>Le PDF et le flyer sont prêts à transmettre. Après l’envoi de ta candidature, le PDF reprend le prénom et le nom saisis. Le PowerPoint s’ajoute dès qu’il est en ligne.</p>
            <KitDownloads />
            <button type="button" className="btn-primary" onClick={() => { setKitOpen(false); scrollToCalendar(); }}>Choisir mes dates <ArrowIcon /></button>
          </section>
        </div>
      )}
    </div>
  );
}

function FundingSection({ onChooseDates }: { onChooseDates: () => void }) {
  const roleIcons = ["users", "briefcase", "route"] as const;

  return (
    <section id="financement" className={styles.funding} aria-labelledby="financement-title">
      <div className={styles.wrap}>
        <div className={styles.sectionIntro}>
          <div className="section-label">Le financement</div>
          <h2 id="financement-title">Comment ton séjour <em>est financé.</em></h2>
          <p>Tu n’as pas à maîtriser les aides avant de postuler. {globalWeeksFundingSentence} AMI Panorama monte le dossier avec toi.</p>
        </div>
        <ol className={styles.fundingSteps}>
          {globalWeeksFunding.steps.map((step, index) => (
            <li key={step.title}>
              <span>0{index + 1}</span>
              <strong>{step.title}</strong>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className={styles.fundingRoles}>
          {globalWeeksFunding.roles.map((role, index) => (
            <article className={styles.fundingRole} key={role.title}>
              <div className={styles.fundingRoleIcon}><Icon name={roleIcons[index]} /></div>
              <h3>{role.title}</h3>
              <ul>
                {role.points.map((point) => <li key={point}><CheckIcon />{point}</li>)}
              </ul>
            </article>
          ))}
        </div>
        <p className={styles.fundingHint}>{globalWeeksFunding.note}</p>
        <div className={styles.fundingActions}>
          <button type="button" className="btn-primary" onClick={onChooseDates}>Choisir mes dates <ArrowIcon /></button>
          <p>Tu peux aussi estimer un séjour avant de postuler.</p>
          <Link href={PUBLIC_SIMULATOR_PATH} className={styles.simulatorButton}>Ouvrir le simulateur <ArrowIcon /></Link>
        </div>
      </div>
    </section>
  );
}
