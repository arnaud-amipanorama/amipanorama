"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { globalWeeksConsentText } from "@/data/globalWeeks";
import {
  DEFAULT_PUBLIC_DURATION_DAYS,
  OPCO_FINDER_URL,
  PUBLIC_DESTINATIONS,
  PUBLIC_DURATION_DAYS,
  PUBLIC_MAX_DAYS,
  PUBLIC_MIN_DAYS,
  PUBLIC_OPCOS,
  PUBLIC_SECTOR_OPCO,
  SIMULATOR_INTRO,
  contractDateChoices,
  contractStatusChoices,
  CFA_CONTRIBUTION_LABEL,
  CFA_MOBILITY_NOTE,
  CFA_MOBILITY_QUESTION,
  GROUP_REFERENT_CHOICES,
  estimateGroupMobility,
  estimatePublicMobility,
  estimateSummary,
  groupSummary,
  stepCompanionCount,
  type ContractDateBucket,
  type ContractStatus,
  type GroupEstimate,
  type GroupReferentChoice,
  type PublicEstimate,
  type PublicStatus,
} from "@/lib/global-weeks/public-estimate";
import styles from "./simulator.module.css";

type Tab = "toi" | "groupe";
type Step = "who" | "destination" | "duration" | "transport" | "opco" | "contract" | "result";
type TransportQuote = "yes" | "no" | "";

const euro = (value: number) => `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Math.round(value))} €`;

const PLACES: Record<string, string> = {
  "Montréal": "Canada",
  "Séville": "Espagne",
  "Londres": "Royaume-Uni",
  "Rome": "Italie",
  "Milan": "Italie",
  "New York": "États-Unis",
  "Miami": "États-Unis",
  "Séoul": "Corée du Sud",
  "Malte": "Malte",
  "Maroc": "Maroc",
  "Berlin": "Allemagne",
};

type Contact = { prenom: string; nom: string; email: string; telephone: string; school: string; employer: string; consent: boolean; company: string };
const emptyContact = (): Contact => ({ prenom: "", nom: "", email: "", telephone: "", school: "", employer: "", consent: false, company: "" });

type GroupRow = {
  key: string;
  opcoId: string;
  count: string;
  contractDate: ContractDateBucket | "";
  contractStatus: ContractStatus | "";
};

function blankRow(key: string, count = ""): GroupRow {
  return { key, opcoId: "", count, contractDate: "", contractStatus: "" };
}

function quoteAmount(quote: TransportQuote, price: string): number | null {
  if (quote !== "yes") return null;
  const value = Number(price);
  return Number.isFinite(value) && value > 0 ? Math.round(value) : null;
}

function transportReady(quote: TransportQuote, price: string): boolean {
  if (quote === "no") return true;
  return quote === "yes" && quoteAmount(quote, price) !== null;
}

function catalogueTransport(destination: string): number | null {
  return PUBLIC_DESTINATIONS.find((place) => place.city === destination)?.transport ?? null;
}

export default function PublicSimulator() {
  const [tab, setTab] = useState<Tab>("toi");
  const [step, setStep] = useState<Step>("who");
  const [status, setStatus] = useState<PublicStatus | "">("");
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState<number>(DEFAULT_PUBLIC_DURATION_DAYS);
  const [opcoId, setOpcoId] = useState<string | null>(null);
  const [contractDate, setContractDate] = useState<ContractDateBucket | "">("");
  const [contractStatus, setContractStatus] = useState<ContractStatus | "">("");
  const [transportQuote, setTransportQuote] = useState<TransportQuote>("");
  const [transportPrice, setTransportPrice] = useState("");
  const [groupDestination, setGroupDestination] = useState("");
  const [groupDays, setGroupDays] = useState<number>(DEFAULT_PUBLIC_DURATION_DAYS);
  const [groupTransportQuote, setGroupTransportQuote] = useState<TransportQuote>("");
  const [groupTransportPrice, setGroupTransportPrice] = useState("");
  const [referentChoice, setReferentChoice] = useState<GroupReferentChoice>("keep");
  const [companions, setCompanions] = useState(1);
  const [rows, setRows] = useState<GroupRow[]>([blankRow("1", "1")]);
  const nextRow = useRef(2);

  useEffect(() => {
    document.body.classList.add("sim-plain");
    return () => document.body.classList.remove("sim-plain");
  }, []);

  const dateChoices = contractDateChoices(status === "alternant" ? opcoId : null);
  const statusChoices = contractStatusChoices(status === "alternant" ? opcoId : null);

  const estimate: PublicEstimate | null = useMemo(() => {
    if (!destination || !status || step !== "result") return null;
    return estimatePublicMobility({
      mode: "individuel",
      status,
      destination,
      days,
      opcoId: status === "etudiant" ? null : opcoId,
      participants: 1,
      contractDate: contractDate || null,
      contractStatus: contractStatus || null,
      transportPerPerson: quoteAmount(transportQuote, transportPrice),
    });
  }, [contractDate, contractStatus, days, destination, opcoId, status, step, transportPrice, transportQuote]);

  const group: GroupEstimate | null = useMemo(() => {
    if (!groupDestination || groupDays < PUBLIC_MIN_DAYS || groupDays > PUBLIC_MAX_DAYS) return null;
    if (!transportReady(groupTransportQuote, groupTransportPrice)) return null;
    const lines = rows.flatMap((row) => {
      const count = Math.round(Number(row.count));
      if (!Number.isFinite(count) || count < 1) return [];
      const dates = contractDateChoices(row.opcoId || null);
      const statuses = contractStatusChoices(row.opcoId || null);
      if (dates.length && !row.contractDate) return [];
      if (statuses.length && !row.contractStatus) return [];
      return [{
        opcoId: row.opcoId || null,
        count,
        contractDate: row.contractDate || null,
        contractStatus: row.contractStatus || null,
      }];
    });
    if (!lines.length || lines.length !== rows.filter((row) => Number(row.count) >= 1).length) return null;
    return estimateGroupMobility({
      destination: groupDestination,
      days: groupDays,
      lines,
      referentChoice,
      companions,
      transportPerPerson: quoteAmount(groupTransportQuote, groupTransportPrice),
    });
  }, [companions, groupDays, groupDestination, groupTransportPrice, groupTransportQuote, referentChoice, rows]);

  const go = (next: Step) => setStep(next);

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <Link className={styles.back} href="/global-weeks">← Global Weeks</Link>
        <p className={styles.intro}>{SIMULATOR_INTRO}</p>
        <div className={styles.tabs} role="tablist" aria-label="Type de simulation">
          <button type="button" role="tab" aria-selected={tab === "toi"} className={`${styles.tab}${tab === "toi" ? ` ${styles.tabOn}` : ""}`} onClick={() => setTab("toi")}>Pour toi</button>
          <button type="button" role="tab" aria-selected={tab === "groupe"} className={`${styles.tab}${tab === "groupe" ? ` ${styles.tabOn}` : ""}`} onClick={() => setTab("groupe")}>Pour un groupe</button>
        </div>

        {tab === "toi" && (
          <section className={styles.card}>
            {step === "who" && (
              <>
                <h1 className={styles.title}>Tu pars en tant qu’alternant ou étudiant ?</h1>
                <div className={styles.choices}>
                  <button type="button" className={styles.choice} onClick={() => { setStatus("alternant"); go("destination"); }}>Alternant<small>Les aides les plus courantes accompagnent l’alternance.</small></button>
                  <button type="button" className={styles.choice} onClick={() => { setStatus("etudiant"); go("destination"); }}>Étudiant<small>AMI Panorama monte le dossier avec toi, sur le prix indicatif du séjour.</small></button>
                </div>
              </>
            )}

            {step === "destination" && (
              <>
                <h1 className={styles.title}>Quelle destination t’intéresse ?</h1>
                <div className={styles.grid}>
                  {PUBLIC_DESTINATIONS.map((place) => (
                    <button type="button" key={place.city} className={`${styles.choice}${destination === place.city ? ` ${styles.choiceOn}` : ""}`} onClick={() => { setDestination(place.city); go("duration"); }}>
                      {place.city}<small>{PLACES[place.city] ?? place.zone}</small>
                    </button>
                  ))}
                </div>
                <div className={styles.actions}><button type="button" className={styles.ghost} onClick={() => go("who")}>Retour</button></div>
              </>
            )}

            {step === "duration" && (
              <>
                <h1 className={styles.title}>Combien de temps ?</h1>
                <p className={styles.lead}>De {PUBLIC_MIN_DAYS} à {PUBLIC_MAX_DAYS} jours. Le format le plus courant d’une Global Week est de 8 jours.</p>
                <div className={styles.choices}>
                  {PUBLIC_DURATION_DAYS.map((value) => (
                    <button type="button" key={value} className={`${styles.choice}${days === value ? ` ${styles.choiceOn}` : ""}`} onClick={() => setDays(value)}>{value} jours</button>
                  ))}
                </div>
                <label className={styles.field}>Autre durée, en jours
                  <input type="number" min={PUBLIC_MIN_DAYS} max={PUBLIC_MAX_DAYS} value={days} onChange={(event) => setDays(Number(event.target.value))} />
                </label>
                <div className={styles.actions}>
                  <button type="button" className={styles.ghost} onClick={() => go("destination")}>Retour</button>
                  <button type="button" className={styles.primary} disabled={days < PUBLIC_MIN_DAYS || days > PUBLIC_MAX_DAYS} onClick={() => go("transport")}>Continuer</button>
                </div>
              </>
            )}

            {step === "transport" && (
              <>
                <h1 id="solo-transport" className={styles.title}>Avez-vous déjà un devis de transport (avion ou train) ?</h1>
                <TransportQuoteFields name="solo-transport" labelId="solo-transport" destination={destination} quote={transportQuote} price={transportPrice} onQuote={setTransportQuote} onPrice={setTransportPrice} />
                <div className={styles.actions}>
                  <button type="button" className={styles.ghost} onClick={() => go("duration")}>Retour</button>
                  <button type="button" className={styles.primary} disabled={!transportReady(transportQuote, transportPrice)} onClick={() => go(status === "etudiant" ? "result" : "opco")}>Continuer</button>
                </div>
              </>
            )}

            {step === "opco" && (
              <>
                <h1 className={styles.title}>Quel OPCO ?</h1>
                <p className={styles.lead}>L’OPCO dépend de la convention collective de ton entreprise. Si tu ne le sais pas encore, on avance avec une estimation d’après nos informations.</p>
                <OpcoHelper />
                <div className={styles.choices}>
                  <button type="button" className={`${styles.choice}${opcoId === null ? ` ${styles.choiceOn}` : ""}`} onClick={() => { setOpcoId(null); setContractDate(""); setContractStatus(""); }}>Je ne le sais pas encore</button>
                  <button type="button" className={`${styles.choice}${opcoId === PUBLIC_SECTOR_OPCO.id ? ` ${styles.choiceOn}` : ""}`} onClick={() => { setOpcoId(PUBLIC_SECTOR_OPCO.id); setContractDate(""); setContractStatus(""); }}>
                    {PUBLIC_SECTOR_OPCO.label}<small>{PUBLIC_SECTOR_OPCO.sector}</small>
                  </button>
                  {PUBLIC_OPCOS.map((opco) => (
                    <button type="button" key={opco.id} className={`${styles.choice}${opcoId === opco.id ? ` ${styles.choiceOn}` : ""}`} onClick={() => { setOpcoId(opco.id); setContractDate(""); setContractStatus(""); }}>
                      {opco.label}<small>{opco.sector}</small>
                    </button>
                  ))}
                </div>
                <div className={styles.actions}>
                  <button type="button" className={styles.ghost} onClick={() => go("transport")}>Retour</button>
                  <button type="button" className={styles.primary} onClick={() => go(dateChoices.length || statusChoices.length ? "contract" : "result")}>Continuer</button>
                </div>
              </>
            )}

            {step === "contract" && (
              <>
                <h1 className={styles.title}>Ton contrat</h1>
                <p className={styles.lead}>Ces deux précisions changent le montant, d’après nos informations.</p>
                {dateChoices.length > 0 && (
                  <div className={styles.choices} role="group" aria-label="Date de signature du contrat">
                    {dateChoices.map((choice) => (
                      <button type="button" key={choice.id} className={`${styles.choice}${contractDate === choice.id ? ` ${styles.choiceOn}` : ""}`} onClick={() => setContractDate(choice.id)}>{choice.label}</button>
                    ))}
                  </div>
                )}
                {statusChoices.length > 0 && (
                  <div className={styles.choices} role="group" aria-label="Situation du contrat pendant le séjour">
                    {statusChoices.map((choice) => (
                      <button type="button" key={choice.id} className={`${styles.choice}${contractStatus === choice.id ? ` ${styles.choiceOn}` : ""}`} onClick={() => setContractStatus(choice.id)}>{choice.label}</button>
                    ))}
                  </div>
                )}
                <div className={styles.actions}>
                  <button type="button" className={styles.ghost} onClick={() => go("opco")}>Retour</button>
                  <button type="button" className={styles.primary} disabled={(dateChoices.length > 0 && !contractDate) || (statusChoices.length > 0 && !contractStatus)} onClick={() => go("result")}>Voir l’estimation</button>
                </div>
              </>
            )}

            {step === "result" && estimate && (
              <Result
                estimate={estimate}
                onBack={() => go(status === "etudiant" ? "transport" : dateChoices.length || statusChoices.length ? "contract" : "opco")}
              />
            )}
          </section>
        )}

        {tab === "groupe" && (
          <div className={styles.flow}>
            <section className={styles.card}>
              <h1 className={styles.title}>Estimation pour un groupe</h1>
              <p className={styles.lead}>Pour une école ou un enseignant. Indique la destination, la durée, puis le nombre d’apprentis par OPCO. Le total et le détail s’affichent tout de suite.</p>
              <OpcoHelper />
              <label className={styles.field}>Destination
                <select value={groupDestination} onChange={(event) => setGroupDestination(event.target.value)}>
                  <option value="">Choisir</option>
                  {PUBLIC_DESTINATIONS.map((place) => <option key={place.city} value={place.city}>{place.city}</option>)}
                </select>
              </label>
              <label className={styles.field}>Durée en jours
                <input type="number" min={PUBLIC_MIN_DAYS} max={PUBLIC_MAX_DAYS} value={groupDays} onChange={(event) => setGroupDays(Number(event.target.value))} />
              </label>
            </section>
            <section className={styles.card}>
              <fieldset className={styles.question}>
                <legend className={styles.questionTitle}>Avez-vous déjà un devis de transport (avion ou train) ?</legend>
                <TransportQuoteFields inFieldset name="group-transport" destination={groupDestination} quote={groupTransportQuote} price={groupTransportPrice} onQuote={setGroupTransportQuote} onPrice={setGroupTransportPrice} />
              </fieldset>
            </section>
            <section className={styles.card}>
              <div className={styles.stack}>
                {rows.map((row) => (
                  <GroupRowEditor key={row.key} row={row} canRemove={rows.length > 1} onChange={(next) => setRows(rows.map((item) => item.key === row.key ? next : item))} onRemove={() => setRows(rows.filter((item) => item.key !== row.key))} />
                ))}
              </div>
              <div className={styles.actions}>
                <button type="button" className={styles.ghost} onClick={() => { const key = String(nextRow.current++); setRows([...rows, blankRow(key)]); }}>Ajouter un OPCO</button>
              </div>
            </section>
            <section className={styles.card}>
              <ReferentChoice choice={referentChoice} companions={companions} onChoice={setReferentChoice} onCompanions={setCompanions} />
            </section>
            {group ? (
              <section className={styles.card} aria-label={group.title}>
                <GroupResult group={group} />
              </section>
            ) : (
              <p className={styles.hint}>Choisis la destination, une durée entre {PUBLIC_MIN_DAYS} et {PUBLIC_MAX_DAYS} jours, le transport, puis complète chaque ligne.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function TransportQuoteFields({ name, labelId, inFieldset = false, destination, quote, price, onQuote, onPrice }: {
  name: string;
  labelId?: string;
  inFieldset?: boolean;
  destination: string;
  quote: TransportQuote;
  price: string;
  onQuote: (quote: TransportQuote) => void;
  onPrice: (price: string) => void;
}) {
  const average = catalogueTransport(destination);
  return (
    <>
      <div className={styles.toggle} role={inFieldset ? undefined : "radiogroup"} aria-labelledby={inFieldset ? undefined : labelId}>
        <label>
          <input type="radio" name={name} value="yes" checked={quote === "yes"} onChange={() => onQuote("yes")} />
          Oui
        </label>
        <label>
          <input type="radio" name={name} value="no" checked={quote === "no"} onChange={() => onQuote("no")} />
          Non
        </label>
      </div>
      {quote !== "" && (
        <div className={styles.answer}>
          {quote === "yes" && (
            <label className={styles.field}>Prix aller-retour par personne
              <input type="number" min={1} inputMode="numeric" value={price} onChange={(event) => onPrice(event.target.value)} />
            </label>
          )}
          {quote === "no" && average !== null && (
            <p className={styles.hint}>Tarif moyen estimé, d’après nos informations : {euro(average)} par personne, au départ de Paris.</p>
          )}
          {quote === "no" && average === null && (
            <p className={styles.hint}>Choisis d’abord la destination. Le tarif moyen estimé, d’après nos informations, dépend de la ville.</p>
          )}
        </div>
      )}
    </>
  );
}

function OpcoHelper() {
  return (
    <details className={styles.helper}>
      <summary>Comment trouver ton OPCO</summary>
      <p>L’OPCO est l’organisme lié au secteur de ton entreprise. Tu peux le demander à tes RH, à ton manager ou à ton école. Tu peux aussi le chercher sur le service officiel France compétences, avec le SIRET de l’entreprise.</p>
      <p><a href={OPCO_FINDER_URL} target="_blank" rel="noreferrer">Ouvrir le service France compétences</a></p>
      <ul className={styles.sectors}>
        {PUBLIC_OPCOS.map((opco) => <li key={opco.id}><strong>{opco.label}.</strong> {opco.sector}</li>)}
        <li><strong>{PUBLIC_SECTOR_OPCO.label}.</strong> {PUBLIC_SECTOR_OPCO.sector}</li>
      </ul>
    </details>
  );
}

function ReferentChoice({ choice, companions, onChoice, onCompanions }: {
  choice: GroupReferentChoice;
  companions: number;
  onChoice: (choice: GroupReferentChoice) => void;
  onCompanions: (count: number) => void;
}) {
  return (
    <fieldset className={styles.question}>
      <legend className={styles.questionTitle}>{CFA_MOBILITY_QUESTION}</legend>
      <p className={styles.lead}>{CFA_MOBILITY_NOTE}</p>
      <div className={styles.choices}>
        {GROUP_REFERENT_CHOICES.map((option) => (
          <div key={option.id}>
            <label className={styles.radio}>
              <input type="radio" name="cfa-budget" value={option.id} checked={choice === option.id} onChange={() => onChoice(option.id)} />
              <span className={styles.dot} aria-hidden="true" />
              <span>{option.label}</span>
            </label>
            {option.id === "companions" && choice === "companions" && (
              <div className={styles.companion}>
                <p className={styles.hint}>Nombre d’accompagnateurs. Le coût de chacun reprend le prix indicatif du séjour, pour la destination et la durée choisies.</p>
                <div className={styles.stepper} role="group" aria-label="Nombre d’accompagnateurs">
                  <button type="button" aria-label="Moins d’accompagnateurs" onClick={() => onCompanions(stepCompanionCount(companions, -1))}>−</button>
                  <input
                    aria-label="Nombre d’accompagnateurs"
                    type="number"
                    min={1}
                    inputMode="numeric"
                    value={companions}
                    onChange={(event) => onCompanions(stepCompanionCount(Number(event.target.value), 0))}
                  />
                  <button type="button" aria-label="Plus d’accompagnateurs" onClick={() => onCompanions(stepCompanionCount(companions, 1))}>+</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </fieldset>
  );
}

function GroupRowEditor({ row, canRemove, onChange, onRemove }: { row: GroupRow; canRemove: boolean; onChange: (row: GroupRow) => void; onRemove: () => void }) {
  const dates = contractDateChoices(row.opcoId || null);
  const statuses = contractStatusChoices(row.opcoId || null);
  return (
    <div className={styles.row}>
      <div className={styles.pair}>
        <label className={styles.field}>OPCO
          <select value={row.opcoId} onChange={(event) => onChange({ ...row, opcoId: event.target.value, contractDate: "", contractStatus: "" })}>
            <option value="">Je ne le sais pas encore</option>
            <option value={PUBLIC_SECTOR_OPCO.id}>{PUBLIC_SECTOR_OPCO.label}</option>
            {PUBLIC_OPCOS.map((opco) => <option key={opco.id} value={opco.id}>{opco.label}</option>)}
          </select>
        </label>
        <label className={styles.field}>Apprentis
          <input type="number" min={1} value={row.count} onChange={(event) => onChange({ ...row, count: event.target.value })} />
        </label>
      </div>
      {dates.length > 0 && (
        <label className={styles.field}>Date du contrat
          <select value={row.contractDate} onChange={(event) => onChange({ ...row, contractDate: event.target.value as ContractDateBucket })}>
            <option value="">Choisir</option>
            {dates.map((choice) => <option key={choice.id} value={choice.id}>{choice.label}</option>)}
          </select>
        </label>
      )}
      {statuses.length > 0 && (
        <label className={styles.field}>Pendant le séjour
          <select value={row.contractStatus} onChange={(event) => onChange({ ...row, contractStatus: event.target.value as ContractStatus })}>
            <option value="">Choisir</option>
            {statuses.map((choice) => <option key={choice.id} value={choice.id}>{choice.label}</option>)}
          </select>
        </label>
      )}
      {canRemove && <button type="button" className={styles.remove} onClick={onRemove}>Retirer cette ligne</button>}
    </div>
  );
}

function Result({ estimate, onBack }: { estimate: PublicEstimate; onBack: () => void }) {
  return (
    <div>
      <h1 className={styles.title}>{estimate.title}</h1>
      {estimate.footnote && <p className={styles.footnote}>{estimate.footnote}</p>}
      <p className={styles.lead}>{estimate.text}</p>
      <TransportLine euros={estimate.transportEuros} quoted={estimate.transportQuoted} />
      <Figures stay={estimate.stayEuros} funding={estimate.fundingEuros} remainder={estimate.remainderEuros} />
      {estimate.referentNote && <p className={styles.referentNote}>{estimate.referentNote}</p>}
      <p className={styles.watch}>{estimate.watchNote}</p>
      <LeadForm
        summary={estimateSummary(estimate)}
        profil={estimate.status === "etudiant" ? "Étudiant" : "Alternant"}
        destination={estimate.destination}
        taille={String(estimate.participants)}
        onBack={onBack}
      />
    </div>
  );
}

function GroupResult({ group }: { group: GroupEstimate }) {
  return (
    <div className={styles.result}>
      <h2 className={styles.title}>{group.title}</h2>
      {group.footnote && <p className={styles.footnote}>{group.footnote}</p>}
      <p className={styles.lead}>{group.text}</p>
      <TransportLine euros={group.transportPerPersonEuros} quoted={group.transportQuoted} />
      <div className={styles.figures}>
        <div><span>Total du groupe</span><b>{euro(group.totalStayEuros)}</b></div>
        <div><span>Financement OPCO</span><b>{euro(group.totalFundingEuros)}</b></div>
        <div><span>{CFA_CONTRIBUTION_LABEL}</span><b>{euro(group.reinjectedEuros)}</b></div>
        <div><span>Reste à charge du groupe</span><b>{euro(group.totalRemainderEuros)}</b></div>
        <div><span>Reste moyen par apprenti</span><b>environ {euro(group.averageRemainderEuros)}</b></div>
      </div>
      <div className={styles.breakdown}>
        <p>Forfait référent mobilité : <b>{euro(group.referentFeesTotalEuros)}</b>, d’après nos informations.</p>
        {group.referentChoice === "companions" && (
          <>
            <p>Coût des accompagnateurs : <b>{group.companions} × {euro(group.companionCostPerPersonEuros)}</b>, soit <b>{euro(group.companionCostTotalEuros)}</b>.</p>
            <p>Accompagnateurs couverts par le budget mobilité : <b>{euro(group.companionsCoveredEuros)}</b>.</p>
            <p>{CFA_CONTRIBUTION_LABEL} : <b>{euro(group.reinjectedEuros)}</b>.</p>
            {group.remainingCompanionEuros > 0 && (
              <p>Le budget mobilité mobilisé ne couvre pas tous les accompagnateurs. Coût d’accompagnateur restant : <b>{euro(group.remainingCompanionEuros)}</b>.</p>
            )}
          </>
        )}
        {group.referentChoice === "keep" && <p>Le CFA ne mobilise pas de budget mobilité dans cette estimation.</p>}
        {group.unusedReferentEuros > 0 && <p>{euro(group.unusedReferentEuros)} du budget mobilité mobilisé restent au-delà du reste à charge du groupe.</p>}
      </div>
      <p className={styles.referentNote}>{CFA_MOBILITY_NOTE}</p>
      <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr><th>OPCO</th><th>Apprentis</th><th>Aide par personne</th><th>Total</th><th>Reste par personne</th></tr>
        </thead>
        <tbody>
          {group.lines.map((line, index) => (
            <tr key={`${line.label}-${index}`}>
              <td><span className={styles.cellLabel}>OPCO</span>{line.label}<span className={styles.hint}>Forfait référent {euro(line.referentPerPersonEuros)}{line.referentToConfirm ? ", à vérifier" : ""}</span></td>
              <td><span className={styles.cellLabel}>Apprentis</span>{line.count}</td>
              <td><span className={styles.cellLabel}>Aide par personne</span>{euro(line.fundingPerPersonEuros)}</td>
              <td><span className={styles.cellLabel}>Total</span>{euro(line.fundingTotalEuros)}</td>
              <td><span className={styles.cellLabel}>Reste par personne</span>{euro(line.remainderPerPersonEuros)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {group.referentCautions.length > 0 && (
        <ul className={styles.cautions}>
          {group.referentCautions.map((caution) => <li key={caution}>{caution}</li>)}
        </ul>
      )}
      <LeadForm summary={groupSummary(group)} profil="Groupe" destination={group.destination} taille={String(group.apprentices)} />
    </div>
  );
}

function TransportLine({ euros, quoted }: { euros: number; quoted: boolean }) {
  return (
    <p className={styles.referentNote}>
      {quoted
        ? `Transport : ${euro(euros)} par personne, d’après le devis.`
        : `Transport : ${euro(euros)} par personne, tarif moyen estimé, d’après nos informations.`}
    </p>
  );
}

function Figures({ stay, funding, remainder, total }: { stay: number; funding: number | null; remainder: number; total?: boolean }) {
  return (
    <div className={styles.figures}>
      <div><span>{total ? "Prix indicatif total" : "Prix indicatif du séjour"}</span><b>{euro(stay)}</b></div>
      <div><span>{total ? "Aide personnelle totale" : "Financement indicatif"}</span><b>{funding === null ? "Aides d’alternance" : euro(funding)}</b></div>
      <div><span>{total ? "Reste à charge total" : "Reste à charge indicatif"}</span><b>{euro(remainder)}</b></div>
    </div>
  );
}

function LeadForm({ summary, profil, destination, taille, onBack }: { summary: string; profil: string; destination: string; taille: string; onBack?: () => void }) {
  const [contact, setContact] = useState<Contact>(emptyContact);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const submitLead = async (event: FormEvent) => {
    event.preventDefault();
    if (!contact.prenom || !contact.nom || !contact.email || !contact.school || !contact.consent) {
      setError("Indique ton prénom, ton nom, ton e-mail, ton école ou CFA, et coche le consentement.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prenom: contact.prenom,
          nom: contact.nom,
          email: contact.email,
          telephone: contact.telephone,
          etablissement: contact.school,
          profil,
          objet: "Simulation Global Weeks",
          destination,
          tailleGroupe: taille,
          message: [summary, `École / CFA : ${contact.school}`, `Employeur : ${contact.employer || "non renseigné"}`].join("\n"),
          rgpd: contact.consent,
          company: contact.company,
          source: "simulateur global weeks",
          page: "/global-weeks/simulateur",
          date: new Date().toISOString(),
        }),
      });
      if (!response.ok) throw new Error("lead");
      setSent(true);
    } catch {
      setError("L’enregistrement n’a pas abouti. Réessaie, ou écris à info@amipanorama.com.");
    } finally {
      setSending(false);
    }
  };

  if (sent) return <p className={styles.success}>C’est enregistré. AMI Panorama revient vers toi pour la suite du dossier.</p>;

  return (
    <form className={styles.form} onSubmit={submitLead}>
      <div className={styles.grid}>
        <label className={styles.field}>Prénom *<input value={contact.prenom} onChange={(event) => setContact({ ...contact, prenom: event.target.value })} autoComplete="given-name" /></label>
        <label className={styles.field}>Nom *<input value={contact.nom} onChange={(event) => setContact({ ...contact, nom: event.target.value })} autoComplete="family-name" /></label>
      </div>
      <div className={styles.grid}>
        <label className={styles.field}>E-mail *<input type="email" value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} autoComplete="email" /></label>
        <label className={styles.field}>Téléphone<input value={contact.telephone} onChange={(event) => setContact({ ...contact, telephone: event.target.value })} autoComplete="tel" /></label>
      </div>
      <label className={styles.field}>École ou CFA *<input value={contact.school} onChange={(event) => setContact({ ...contact, school: event.target.value })} /></label>
      <label className={styles.field}>Employeur<input value={contact.employer} onChange={(event) => setContact({ ...contact, employer: event.target.value })} /></label>
      <label className={styles.consent}><input type="checkbox" checked={contact.consent} onChange={(event) => setContact({ ...contact, consent: event.target.checked })} /><span>{globalWeeksConsentText} <Link href="/politique-de-confidentialite">Politique de confidentialité</Link>.</span></label>
      <label className={styles.honeypot} aria-hidden="true">Entreprise<input tabIndex={-1} autoComplete="off" value={contact.company} onChange={(event) => setContact({ ...contact, company: event.target.value })} /></label>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.actions}>
        {onBack ? <button type="button" className={styles.ghost} onClick={onBack}>Retour</button> : <span />}
        <button type="submit" className={styles.primary} disabled={sending}>{sending ? "Envoi…" : "Enregistrer mon estimation"}</button>
      </div>
    </form>
  );
}
