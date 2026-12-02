import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";

const RULES_PATH = "/reglement-concours-photo";
const RULES_URL = `https://amipanorama.com${RULES_PATH}`;
const PRIVACY_PATH = "/politique-de-confidentialite";
const INSTAGRAM_URL = "https://instagram.com/ami.panorama";

export const metadata: Metadata = {
  title: "Règlement du concours photo",
  description:
    "Règlement du jeu-concours photo Instagram « La pépite de ta mobilité », organisé par AMI Panorama. Conditions de participation, lots et calendrier.",
  alternates: { canonical: RULES_PATH },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Règlement du concours photo « La pépite de ta mobilité »",
    description:
      "Jeu-concours photo Instagram organisé par AMI Panorama. Conditions de participation, lots et calendrier.",
    url: RULES_PATH,
    type: "website",
    locale: "fr_FR",
  },
};

function Mail() {
  return <a href="mailto:info@amipanorama.com">info@amipanorama.com</a>;
}

function Instagram() {
  return (
    <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
      @ami.panorama
    </a>
  );
}

function P({ children }: { children: ReactNode }) {
  return <p>{children}</p>;
}

function Ol({ children }: { children: ReactNode }) {
  return <ol className="rules-ol">{children}</ol>;
}

function Ul({ children }: { children: ReactNode }) {
  return <ul className="rules-ul">{children}</ul>;
}

const articles: { id: string; title: string; content: ReactNode }[] = [
  {
    id: "article-1",
    title: "Article 1 — Organisateur",
    content: (
      <>
        <P>
          Le jeu-concours gratuit sans obligation d’achat intitulé « La pépite de ta mobilité » (ci-après le « Concours ») est organisé par :
        </P>
        <P>
          <strong>AMI PANORAMA</strong>, société par actions simplifiée (SAS), au capital social de 5 000 €, immatriculée au RCS de Strasbourg sous le n° 978 133 528, SIRET 978 133 528 00015, dont le siège social est situé au 2 rue Wimpheling, 67000 Strasbourg, France (ci-après « AMI Panorama » ou « l’Organisateur »).
        </P>
        <P>
          Contact : <Mail />
        </P>
        <P>
          Le Concours n’est ni organisé, ni parrainé, ni administré, ni associé à Instagram, Meta Platforms Ireland Limited ou Meta Platforms, Inc. Toutes les questions, réclamations ou demandes relatives au Concours doivent être adressées exclusivement à AMI Panorama, et non à Instagram ou à Meta.
        </P>
        <P>
          Grand Theft Auto VI / GTA VI est une marque de Take-Two Interactive Software, Inc. et/ou de Rockstar Games. Le Concours n’est ni organisé, ni parrainé, ni associé à Take-Two Interactive Software, Inc. ou à Rockstar Games.
        </P>
      </>
    ),
  },
  {
    id: "article-2",
    title: "Article 2 — Objet",
    content: (
      <>
        <P>
          Le Concours a pour objet de récompenser les photographies les plus drôles, inattendues ou représentatives de l’esprit d’une mobilité organisée avec AMI Panorama.
        </P>
        <P>
          Les gagnants sont désignés par un jury, selon les critères définis à l’article 7. Il ne s’agit ni d’un tirage au sort, ni d’un jeu de hasard.
        </P>
      </>
    ),
  },
  {
    id: "article-3",
    title: "Article 3 — Durée et calendrier",
    content: (
      <>
        <P>
          Le Concours se déroule selon le calendrier suivant, toutes les heures s’entendant selon le fuseau horaire de Paris (Europe/Paris) :
        </P>
        <Ul>
          <li>
            <strong>Ouverture des participations :</strong> à compter de la publication de l’annonce officielle du Concours sur le compte Instagram <Instagram /> ;
          </li>
          <li>
            <strong>Clôture des participations :</strong> le 20 décembre 2026 à 23 h 59 ;
          </li>
          <li>
            <strong>Annonce des résultats :</strong> le 7 janvier 2027, sur les stories du compte Instagram <Instagram />.
          </li>
        </Ul>
        <P>
          Toute participation reçue ou rendue visible après la date et l’heure de clôture sera irrecevable.
        </P>
      </>
    ),
  },
  {
    id: "article-4",
    title: "Article 4 — Conditions de participation",
    content: (
      <>
        <P>
          Le Concours est ouvert à toute personne physique remplissant cumulativement les conditions suivantes :
        </P>
        <Ol>
          <li>être âgée de 18 ans révolus à la date de sa participation ;</li>
          <li>avoir effectué une mobilité, un séjour ou un programme organisé par AMI Panorama ;</li>
          <li>disposer d’un compte Instagram personnel, public ou privé, en état de fonctionnement ;</li>
          <li>accepter sans réserve le présent règlement.</li>
        </Ol>
        <P>
          Le Concours est limité à une participation par personne (un même compte Instagram et une même personne physique).
        </P>
        <P>
          Ne peuvent pas participer : les salariés, dirigeants et prestataires habituels d’AMI Panorama directement impliqués dans l’organisation du Concours, ainsi que les membres de leur foyer fiscal.
        </P>
        <P>
          AMI Panorama se réserve le droit de demander tout justificatif utile (pièce d’identité, attestation de participation à une mobilité AMI Panorama) avant la remise d’un lot.
        </P>
      </>
    ),
  },
  {
    id: "article-5",
    title: "Article 5 — Modalités de participation",
    content: (
      <>
        <P>
          La participation est gratuite et sans obligation d’achat. Elle s’effectue exclusivement sur Instagram, selon les étapes suivantes :
        </P>
        <Ol>
          <li>
            publier, en story Instagram, une photographie de sa mobilité effectuée avec AMI Panorama, choisie pour son caractère drôle, inattendu ou mémorable ;
          </li>
          <li>
            mentionner le compte <Instagram /> dans cette story ;
          </li>
          <li>
            si le compte du participant est privé, accepter la demande de suivi d’AMI Panorama afin que la participation puisse être vue et comptabilisée.
          </li>
        </Ol>
        <P>
          La photographie doit avoir été réalisée par le participant, ou le participant doit en détenir les droits et les autorisations nécessaires, conformément à l’article 10.
        </P>
        <P>
          La story Instagram n’étant visible que 24 heures, il appartient au participant de s’assurer qu’AMI Panorama peut effectivement la consulter pendant cette période (compte public, ou compte privé ayant accepté la demande de suivi). AMI Panorama consigne les participations éligibles pendant la durée de visibilité de chaque story. À titre facultatif, le participant peut également adresser à <Instagram />, en message privé, une capture d’écran de sa story afin de faciliter le recensement.
        </P>
        <P>Ne sont pas admises, notamment :</P>
        <Ul>
          <li>les photos sans lien avec une mobilité AMI Panorama ;</li>
          <li>les publications ne mentionnant pas <Instagram /> ;</li>
          <li>
            les contenus offensants, discriminatoires, à caractère sexuel, violents, portant atteinte à un tiers, ou contraires à la loi ou aux conditions d’utilisation d’Instagram ;
          </li>
          <li>les montages trompeurs présentés comme une photo de mobilité ;</li>
          <li>les participations multiples destinées à fausser le Concours.</li>
        </Ul>
      </>
    ),
  },
  {
    id: "article-6",
    title: "Article 6 — Nombre de lots et dotations",
    content: (
      <>
        <P>
          Trois lots sont mis en jeu. Chaque gagnant ne peut recevoir qu’un seul lot. Les lots sont attribués par le jury, par ordre de classement.
        </P>
        <h3 className="rules-h3">1er lot</h3>
        <P>
          Un exemplaire de <em>Grand Theft Auto VI</em> (GTA VI), édition Standard, en version numérique, d’une valeur indicative de <strong>79,99 € TTC</strong> (prix constaté sur le PlayStation Store et le Microsoft Store en France au 1er décembre 2026).
        </P>
        <P>
          Le gagnant choisit la plateforme parmi celles officiellement disponibles au moment de la remise du lot, à ce jour PlayStation 5 ou Xbox Series X|S. Aucune version PC n’était officiellement commercialisée à la date du présent règlement.
        </P>
        <P>
          Si, au moment de la remise, le jeu n’était plus disponible dans les conditions ci-dessus, si le gagnant ne dispose d’aucune plateforme compatible, ou en cas de difficulté d’approvisionnement, AMI Panorama remettra une carte cadeau d’une valeur équivalente à 79,99 € TTC, utilisable chez un revendeur de biens culturels ou de jeux vidéo (par exemple Fnac ou enseigne équivalente), ou un bon d’achat numérique de même valeur.
        </P>
        <P>
          Le lot n’inclut pas la console, les accessoires, un abonnement en ligne, une édition supérieure (édition Ultime ou équivalente), ni les éventuels contenus additionnels payants.
        </P>
        <h3 className="rules-h3">2e lot</h3>
        <P>
          Une place de festival ou de concert, d’une valeur maximale de <strong>100 € TTC</strong>, selon les disponibilités.
        </P>
        <P>
          Le gagnant propose un événement de son choix, en France métropolitaine, accessible aux personnes majeures, compatible avec cette valeur maximale. AMI Panorama procède à l’achat dans la limite du plafond et sous réserve de disponibilité. Le transport, l’hébergement, les consommations et les éventuels frais annexes restent à la charge du gagnant. L’événement devra avoir lieu au plus tard le 31 décembre 2027.
        </P>
        <P>
          Si aucun événement correspondant ne peut être identifié d’un commun accord dans un délai de 30 jours à compter de la confirmation du gagnant, AMI Panorama remettra une carte cadeau culture (billetterie, Fnac ou enseigne équivalente) d’un montant de 100 € TTC.
        </P>
        <h3 className="rules-h3">3e lot</h3>
        <P>
          Une carte cadeau Fnac d’une valeur de <strong>50 € TTC</strong>, utilisable en magasin et sur fnac.com selon les conditions de l’émetteur.
        </P>
        <P>
          En cas d’indisponibilité, AMI Panorama remettra une carte cadeau culture équivalente d’une valeur de 50 € TTC.
        </P>
        <P>
          Les valeurs indiquées sont des valeurs indicatives TTC au jour de la rédaction du présent règlement. Elles ne donnent lieu à aucune contrepartie en espèces, ni à aucun remboursement de la différence si le prix constaté au moment de l’achat est inférieur.
        </P>
      </>
    ),
  },
  {
    id: "article-7",
    title: "Article 7 — Jury et critères de sélection",
    content: (
      <>
        <P>Les gagnants sont désignés par un jury composé de membres de l’équipe AMI Panorama.</P>
        <P>
          Le jury retient les trois photographies qu’il juge les plus réussies au regard des critères suivants, appréciés souverainement et sans qu’aucun d’eux ne soit à lui seul déterminant :
        </P>
        <Ul>
          <li>l’humour et le caractère inattendu de la photo ;</li>
          <li>l’originalité ;</li>
          <li>l’esprit de la mobilité (convivialité, découverte, souvenirs de groupe, décalage du voyage).</li>
        </Ul>
        <P>
          Le jury n’est pas tenu de motiver publiquement ses choix. Ses décisions sont définitives, sous réserve du respect du présent règlement.
        </P>
        <P>
          En cas d’ex aequo, le jury départage les participants concernés. Si un gagnant est disqualifié ou ne réclame pas son lot dans le délai prévu, le jury pourra attribuer le lot à un participant suivant, sans qu’un nouveau concours soit organisé.
        </P>
      </>
    ),
  },
  {
    id: "article-8",
    title: "Article 8 — Annonce des résultats et remise des lots",
    content: (
      <>
        <P>
          Les résultats sont annoncés le 7 janvier 2027 en story sur le compte Instagram <Instagram />. Les gagnants sont également contactés en message privé Instagram, et le cas échéant par e-mail s’ils l’ont communiqué.
        </P>
        <P>
          Chaque gagnant dispose d’un délai de <strong>14 jours calendaires</strong> à compter de la première tentative de contact d’AMI Panorama pour confirmer son identité, accepter le lot et communiquer les informations nécessaires à la remise (nom, prénom, âge ou justificatif de majorité, adresse e-mail, adresse postale en France le cas échéant, plateforme choisie pour le 1er lot, événement souhaité pour le 2e lot).
        </P>
        <P>
          À défaut de réponse complète dans ce délai, le gagnant est réputé avoir renoncé à son lot. AMI Panorama pourra alors l’attribuer à un autre participant ou en disposer librement.
        </P>
        <P>
          Les lots sont remis, selon leur nature, par envoi d’un code numérique, d’une carte cadeau, par commande livrée à une adresse en France, ou par réservation de billet au nom du gagnant. AMI Panorama prend en charge les frais raisonnables d’envoi en France métropolitaine. Aucun envoi n’est garanti hors de France ; une solution alternative (code numérique ou carte cadeau) pourra alors être proposée.
        </P>
        <P>
          Les lots ne sont ni échangeables, ni remboursables, ni convertibles en espèces, même partiellement, sauf substitution prévue au présent règlement ou imposée par un cas de force majeure ou une indisponibilité.
        </P>
        <P>
          AMI Panorama demandera l’accord explicite de chaque gagnant avant tout repost, toute republication ou toute communication reprenant sa photographie ou permettant de l’identifier au-delà de l’annonce des résultats sur Instagram.
        </P>
      </>
    ),
  },
  {
    id: "article-9",
    title: "Article 9 — Acceptation du règlement",
    content: (
      <P>
        Le seul fait de participer au Concours implique l’acceptation pleine et entière du présent règlement, ainsi que des conditions d’utilisation d’Instagram, qui s’appliquent indépendamment.
      </P>
    ),
  },
  {
    id: "article-10",
    title: "Article 10 — Propriété intellectuelle et droit à l’image",
    content: (
      <>
        <P>En participant, le participant garantit :</P>
        <Ul>
          <li>être l’auteur de la photographie adressée, ou détenir tous les droits nécessaires pour la soumettre au Concours ;</li>
          <li>que la photographie n’enfreint pas les droits des tiers (droit d’auteur, droit à l’image, vie privée, marques, etc.) ;</li>
          <li>
            avoir obtenu, le cas échéant, l’accord préalable des personnes identifiables figurant sur la photographie, et, s’il s’agit de mineurs, l’accord du ou des titulaires de l’autorité parentale, étant rappelé que seuls les majeurs peuvent participer.
          </li>
        </Ul>
        <P>
          Le participant conserve l’intégralité de ses droits sur sa photographie. AMI Panorama ne reproduira, ne republiera et ne réutilisera la photographie (notamment en story, sur son compte Instagram, son site ou ses supports de communication) <strong>qu’après accord explicite du participant</strong>. Cet accord, s’il est donné, précise le support et la durée convenus. Il est distinct de la participation au Concours et peut être refusé sans incidence sur l’éligibilité ou l’attribution d’un lot, sous réserve des mentions strictement nécessaires à l’annonce des résultats (prénom ou identifiant Instagram du gagnant).
        </P>
        <P>
          Le participant garantit AMI Panorama contre tout recours d’un tiers lié au non-respect des garanties du présent article.
        </P>
      </>
    ),
  },
  {
    id: "article-11",
    title: "Article 11 — Données personnelles",
    content: (
      <>
        <P>
          AMI Panorama, responsable de traitement, traite les données personnelles des participants (identifiant Instagram, contenus de participation, et, pour les gagnants, nom, prénom, coordonnées, justificatifs utiles à la remise du lot) exclusivement pour :
        </P>
        <Ul>
          <li>vérifier l’éligibilité et gérer le Concours ;</li>
          <li>désigner et prévenir les gagnants ;</li>
          <li>remettre les lots ;</li>
          <li>répondre à d’éventuelles réclamations et respecter ses obligations légales.</li>
        </Ul>
        <P>
          La base juridique est l’exécution de mesures précontractuelles et contractuelles liées à la participation au Concours, ainsi que le respect d’obligations légales le cas échéant. Les données ne sont ni vendues, ni utilisées à des fins de prospection commerciale sans accord distinct.
        </P>
        <P>
          Les données des participants non gagnants sont conservées au plus tard jusqu’à 3 mois après l’annonce des résultats, puis supprimées ou anonymisées. Les données des gagnants sont conservées pendant la durée nécessaire à la remise du lot, puis pendant le délai de prescription applicable aux obligations comptables et de preuve (en pratique, jusqu’à 5 ans pour les pièces justificatives concernées, et les durées comptables légales le cas échéant).
        </P>
        <P>
          Conformément au Règlement (UE) 2016/679 (RGPD) et à la loi « Informatique et Libertés », chaque participant dispose d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et, le cas échéant, de portabilité, ainsi que du droit d’introduire une réclamation auprès de la CNIL (<a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer">www.cnil.fr</a>). Ces droits s’exercent en écrivant à <Mail />, sous réserve que l’effacement demandé avant la fin du Concours puisse entraîner l’annulation de la participation s’il rend sa gestion impossible.
        </P>
        <P>
          Pour plus d’informations, voir la Politique de confidentialité :{" "}
          <Link href={PRIVACY_PATH}>https://amipanorama.com{PRIVACY_PATH}</Link>
        </P>
      </>
    ),
  },
  {
    id: "article-12",
    title: "Article 12 — Responsabilité, fraude et force majeure",
    content: (
      <>
        <P>
          AMI Panorama ne saurait être tenue responsable des dysfonctionnements d’Instagram, d’Internet, des messageries, ou de toute défaillance technique indépendante de sa volonté empêchant une participation d’être vue, enregistrée ou prise en compte.
        </P>
        <P>
          AMI Panorama se réserve le droit d’exclure toute participation incomplète, non conforme, tardive, multiple ou frauduleuse, et, en cas de fraude manifeste, de disqualifier le participant concerné.
        </P>
        <P>
          En cas de force majeure, de motif légitime ou de circonstances exceptionnelles (indisponibilité d’un lot, interruption d’Instagram, événement rendant le déroulement du Concours impossible ou inéquitable), AMI Panorama pourra écourter, proroger, modifier, suspendre ou annuler le Concours. Elle en informera les participants par une publication sur le compte <Instagram /> et, si possible, par une mise à jour du présent règlement. Sa responsabilité ne saurait être engagée de ce fait, au-delà du remplacement d’un lot indisponible par un lot de nature et de valeur équivalentes.
        </P>
      </>
    ),
  },
  {
    id: "article-13",
    title: "Article 13 — Droit applicable et litiges",
    content: (
      <>
        <P>Le présent règlement est soumis au droit français.</P>
        <P>
          Pour toute question relative au Concours, les participants peuvent écrire à <Mail />.
        </P>
        <P>
          En cas de litige, les parties s’efforceront de trouver une solution amiable. À défaut d’accord, le litige sera soumis aux tribunaux compétents, dans les conditions de droit commun, et, pour les consommateurs, conformément aux règles de compétence applicables.
        </P>
      </>
    ),
  },
  {
    id: "article-14",
    title: "Article 14 — Consultation du règlement",
    content: (
      <>
        <P>
          Le présent règlement peut être consulté pendant toute la durée du Concours, et jusqu’à la remise effective des lots, à l’adresse :
        </P>
        <P>
          <a href={RULES_URL}>{RULES_URL}</a>
        </P>
        <P>
          Il peut également être obtenu sur simple demande écrite adressée à <Mail />.
        </P>
      </>
    ),
  },
];

export default function ReglementConcoursPhotoPage() {
  return (
    <>
      <section style={{ paddingTop: 140, paddingBottom: 56, background: "var(--bg)" }}>
        <div style={{ maxWidth: 760, margin: "0 auto", padding: "0 24px" }}>
          <div className="section-label">Jeu-concours</div>
          <h1
            style={{
              fontSize: "clamp(28px, 4vw, 44px)",
              fontWeight: 700,
              letterSpacing: "-0.04em",
              marginBottom: 16,
            }}
          >
            Règlement du jeu-concours photo « La pépite de ta mobilité »
          </h1>
          <p style={{ fontSize: 14, color: "var(--text-muted)", lineHeight: 1.7, marginBottom: 12 }}>
            Organisé par AMI Panorama. Règlement du 2 décembre 2026.
          </p>
          <p style={{ fontSize: 14, color: "var(--text-muted)", lineHeight: 1.7 }}>
            Le présent règlement est disponible à l’adresse suivante :{" "}
            <a href={RULES_URL} style={{ color: "var(--blue)", textDecoration: "underline", textUnderlineOffset: 3, overflowWrap: "anywhere" }}>
              {RULES_URL}
            </a>
          </p>
        </div>
      </section>

      <section style={{ padding: "0 24px 96px", background: "var(--bg)" }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <div
            style={{
              background: "var(--bg-1)",
              border: "1px solid var(--border)",
              borderRadius: 16,
              overflow: "hidden",
            }}
          >
            {articles.map(({ id, title, content }, index) => (
              <article
                key={id}
                id={id}
                className="rules-shell"
                aria-labelledby={`${id}-title`}
                style={{
                  borderBottom: index < articles.length - 1 ? "1px solid var(--border)" : "none",
                }}
              >
                <h2 id={`${id}-title`} className="rules-h2">
                  {title}
                </h2>
                <div className="rules-body">{content}</div>
              </article>
            ))}
          </div>

          <div style={{ marginTop: 32, display: "flex", gap: 16, flexWrap: "wrap" }}>
            <Link href="/" className="btn-ghost" style={{ fontSize: 13, padding: "9px 20px" }}>
              Retour à l&apos;accueil
            </Link>
            <Link href={PRIVACY_PATH} className="btn-ghost" style={{ fontSize: 13, padding: "9px 20px" }}>
              Politique de confidentialité
            </Link>
          </div>
        </div>
      </section>

      <style>{`
        .rules-shell {
          padding: 36px 40px;
          scroll-margin-top: 110px;
        }
        .rules-h2 {
          font-size: 16px;
          font-weight: 600;
          letter-spacing: -0.02em;
          margin: 0 0 16px;
          color: var(--text-primary);
        }
        .rules-h3 {
          font-size: 15px;
          font-weight: 600;
          letter-spacing: -0.02em;
          margin: 8px 0 0;
          color: var(--text-primary);
        }
        .rules-body {
          display: flex;
          flex-direction: column;
          gap: 12px;
          font-size: 14px;
          color: var(--text-secondary);
          line-height: 1.8;
        }
        .rules-body p { margin: 0; }
        .rules-body a {
          color: var(--blue);
          text-decoration: underline;
          text-underline-offset: 3px;
          overflow-wrap: anywhere;
        }
        .rules-body a:focus-visible {
          outline: 2px solid var(--blue);
          outline-offset: 2px;
        }
        .rules-body strong { font-weight: 600; color: var(--text-primary); }
        .rules-ol,
        .rules-ul {
          margin: 0;
          padding: 0;
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .rules-ol { counter-reset: rule; }
        .rules-ol > li,
        .rules-ul > li {
          position: relative;
          padding-left: 1.35rem;
        }
        .rules-ol > li { counter-increment: rule; }
        .rules-ol > li::before {
          content: counter(rule) ".";
          position: absolute;
          left: 0;
          top: 0;
          color: var(--blue);
          font-weight: 600;
        }
        .rules-ul > li::before {
          content: "";
          position: absolute;
          left: 0;
          top: 0.72em;
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: var(--blue);
        }
        @media (max-width: 640px) {
          .rules-shell { padding: 24px 18px; }
          .rules-body { font-size: 15px; line-height: 1.75; }
          .rules-h2 { font-size: 17px; }
        }
      `}</style>
    </>
  );
}
