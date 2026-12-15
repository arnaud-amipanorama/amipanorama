import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";

const RULES_PATH = "/reglement-concours-photo";
const RULES_URL = `https://amipanorama.com${RULES_PATH}`;
const PRIVACY_PATH = "/politique-de-confidentialite";
const INSTAGRAM_URL = "https://instagram.com/ami.panorama";

export const metadata: Metadata = {
  title: "Règlement du concours photo de Noël",
  description:
    "Règlement du jeu-concours photo « Concours de Noël AMI Panorama – La pépite de ta mobilité », organisé par AMI Panorama. Conditions de participation, lot et calendrier.",
  alternates: { canonical: RULES_PATH },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Règlement du concours photo « Concours de Noël AMI Panorama – La pépite de ta mobilité »",
    description:
      "Jeu-concours photo de Noël organisé par AMI Panorama. Conditions de participation, lot et calendrier.",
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
          Le jeu-concours gratuit sans obligation d’achat intitulé « Concours de Noël AMI Panorama – La pépite de ta mobilité » (ci-après le « Concours ») est organisé par :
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
          Le Concours a pour objet de récompenser la photographie la plus drôle, jolie ou originale d’une mobilité à l’étranger, représentative de l’esprit de cette mobilité.
        </P>
        <P>
          Le gagnant est désigné par un jury, selon les critères définis à l’article 7. Il ne s’agit ni d’un tirage au sort, ni d’un jeu de hasard.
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
            <strong>Annonce du résultat :</strong> le 7 janvier 2027, sur les stories du compte Instagram <Instagram />.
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
          Le Concours est ouvert à tout étudiant ou alternant majeur remplissant cumulativement les conditions suivantes :
        </P>
        <Ol>
          <li>être âgé de 18 ans révolus à la date de sa participation ;</li>
          <li>avoir effectué une mobilité à l’étranger ;</li>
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
          Lorsque la mobilité a été effectuée avec AMI Panorama, le participant indique, dans son commentaire sous le post Instagram du Concours, son école ainsi que la date ou la période de sa mobilité, conformément à l’article 5.
        </P>
        <P>
          AMI Panorama se réserve le droit de demander tout justificatif utile (pièce d’identité, justificatif de la mobilité à l’étranger et, le cas échéant, justificatif de la mobilité effectuée avec AMI Panorama) avant la remise du lot.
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
          La participation est gratuite et sans obligation d’achat. Elle s’effectue exclusivement sur Instagram. Les trois étapes suivantes sont cumulatives : seules ces trois étapes réunies valident la participation.
        </P>
        <Ol>
          <li>
            <strong>Étape 1.</strong> S’abonner au compte Instagram <Instagram />.
          </li>
          <li>
            <strong>Étape 2.</strong> Publier un commentaire sous le post Instagram du jeu-concours, mentionnant sa mobilité à l’étranger. Si cette mobilité a été effectuée avec AMI Panorama, le commentaire indique son école et la date ou la période de départ. Le commentaire tague deux (2) amis alternants, ou deux personnes avec qui le participant aimerait partir en mobilité.
          </li>
          <li>
            <strong>Étape 3.</strong> Repartager le post du jeu-concours en story Instagram et publier, en story Instagram, la photo de son meilleur moment de mobilité (drôle, jolie ou originale), en mentionnant le compte <Instagram />. Si le compte du participant est privé, accepter la demande de suivi d’AMI Panorama afin que la story puisse être vue et validée.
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
          <li>les participations qui n’accomplissent pas les trois étapes cumulatives ;</li>
          <li>les photos sans lien avec une mobilité à l’étranger ;</li>
          <li>les stories ne mentionnant pas <Instagram /> ;</li>
          <li>les commentaires qui ne taguent pas deux amis, dans les conditions de l’étape 2 ;</li>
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
    title: "Article 6 — Lot et dotation",
    content: (
      <>
        <P>
          Un seul lot est mis en jeu. Un seul gagnant est désigné par le jury. Le gagnant choisit l’une des deux options suivantes :
        </P>
        <h3 className="rules-h3">Option 1 — Grand Theft Auto VI</h3>
        <P>
          Le jeu vidéo <em>Grand Theft Auto VI</em> (GTA VI), édition Standard, sur la plateforme choisie par le gagnant : PlayStation 5 ou Xbox Series X|S, ou une plateforme équivalente si le jeu n’est pas encore disponible au moment de la remise.
        </P>
        <P>
          Le lot n’inclut pas la console, les accessoires, un abonnement en ligne, une édition supérieure (édition Ultime ou équivalente), ni les éventuels contenus additionnels payants. Aucune valeur en euros n’est indiquée pour cette option.
        </P>
        <h3 className="rules-h3">Option 2 — Carte cadeau Fnac</h3>
        <P>
          Une carte cadeau Fnac d’une valeur de <strong>50 € TTC</strong>, utilisable en magasin et sur fnac.com selon les conditions de l’émetteur.
        </P>
        <P>
          En cas d’indisponibilité, AMI Panorama remettra une carte cadeau culture équivalente d’une valeur de 50 € TTC.
        </P>
        <P>
          Le gagnant ne peut recevoir qu’une seule de ces deux options. Seule la valeur de la carte cadeau Fnac est indiquée, en TTC, au jour de la rédaction du présent règlement. Le lot ne donne lieu à aucune contrepartie en espèces, ni à aucun remboursement de la différence si le prix constaté au moment de l’achat de la carte cadeau est inférieur.
        </P>
      </>
    ),
  },
  {
    id: "article-7",
    title: "Article 7 — Jury et critères de sélection",
    content: (
      <>
        <P>Le gagnant est désigné par un jury composé de membres de l’équipe AMI Panorama.</P>
        <P>
          Le jury retient la photographie qu’il juge la plus réussie au regard des critères suivants, appréciés souverainement et sans qu’aucun d’eux ne soit à lui seul déterminant :
        </P>
        <Ul>
          <li>l’humour, le caractère joli ou le caractère inattendu de la photo ;</li>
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
    title: "Article 8 — Annonce du résultat et remise du lot",
    content: (
      <>
        <P>
          Le résultat est annoncé le 7 janvier 2027 en story sur le compte Instagram <Instagram />. Le gagnant est également contacté en message privé Instagram, et le cas échéant par e-mail s’il l’a communiqué.
        </P>
        <P>
          Le gagnant dispose d’un délai de <strong>14 jours calendaires</strong> à compter de la première tentative de contact d’AMI Panorama pour confirmer son identité, accepter le lot, indiquer l’option choisie et communiquer les informations nécessaires à la remise (nom, prénom, âge ou justificatif de majorité, adresse e-mail, adresse postale en France le cas échéant et, s’il choisit <em>Grand Theft Auto VI</em>, la plateforme retenue : PlayStation 5 ou Xbox Series X|S).
        </P>
        <P>
          À défaut de réponse complète dans ce délai, le gagnant est réputé avoir renoncé à son lot. AMI Panorama pourra alors l’attribuer à un autre participant ou en disposer librement.
        </P>
        <P>
          Le lot est remis, selon l’option choisie, par envoi d’un code numérique, d’une carte cadeau, ou par commande livrée à une adresse en France. AMI Panorama prend en charge les frais raisonnables d’envoi en France métropolitaine. Aucun envoi n’est garanti hors de France ; une solution alternative (code numérique ou carte cadeau) pourra alors être proposée.
        </P>
        <P>
          Une fois l’option choisie, le lot n’est ni échangeable, ni remboursable, ni convertible en espèces, même partiellement, sauf substitution prévue au présent règlement ou imposée par un cas de force majeure ou une indisponibilité.
        </P>
        <P>
          AMI Panorama demandera l’accord explicite du gagnant avant tout repost, toute republication ou toute communication reprenant sa photographie ou permettant de l’identifier au-delà de l’annonce du résultat sur Instagram.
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
          Le participant conserve l’intégralité de ses droits sur sa photographie. AMI Panorama ne reproduira, ne republiera et ne réutilisera la photographie (notamment en story, sur son compte Instagram, son site ou ses supports de communication) <strong>qu’après accord explicite du participant</strong>. Cet accord, s’il est donné, précise le support et la durée convenus. Il est distinct de la participation au Concours et peut être refusé sans incidence sur l’éligibilité ou l’attribution d’un lot, sous réserve des mentions strictement nécessaires à l’annonce du résultat (prénom ou identifiant Instagram du gagnant).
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
          AMI Panorama, responsable de traitement, traite les données personnelles des participants (identifiant Instagram, contenus de participation, et, pour le gagnant, nom, prénom, coordonnées, justificatifs utiles à la remise du lot) exclusivement pour :
        </P>
        <Ul>
          <li>vérifier l’éligibilité et gérer le Concours ;</li>
          <li>désigner et prévenir le gagnant ;</li>
          <li>remettre le lot ;</li>
          <li>répondre à d’éventuelles réclamations et respecter ses obligations légales.</li>
        </Ul>
        <P>
          La base juridique est l’exécution de mesures précontractuelles et contractuelles liées à la participation au Concours, ainsi que le respect d’obligations légales le cas échéant. Les données ne sont ni vendues, ni utilisées à des fins de prospection commerciale sans accord distinct.
        </P>
        <P>
          Les données des participants non gagnants sont conservées au plus tard jusqu’à 3 mois après l’annonce du résultat, puis supprimées ou anonymisées. Les données du gagnant sont conservées pendant la durée nécessaire à la remise du lot, puis pendant le délai de prescription applicable aux obligations comptables et de preuve (en pratique, jusqu’à 5 ans pour les pièces justificatives concernées, et les durées comptables légales le cas échéant).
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
          Le présent règlement peut être consulté pendant toute la durée du Concours, et jusqu’à la remise effective du lot, à l’adresse :
        </P>
        <P>
          <a href={RULES_URL}>{RULES_URL}</a>
        </P>
        <P>
          Il peut également être obtenu sur simple demande écrite adressée à <Mail />.
        </P>
        <P>
          Les conditions de participation, ouvertes à tout étudiant ou alternant majeur ayant effectué une mobilité à l’étranger, et les trois étapes Instagram cumulatives qui valident la participation, figurent aux articles 4 et 5.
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
            Règlement du jeu-concours photo « Concours de Noël AMI Panorama – La pépite de ta mobilité »
          </h1>
          <p style={{ fontSize: 14, color: "var(--text-muted)", lineHeight: 1.7, marginBottom: 12 }}>
            Organisé par AMI Panorama. Règlement du 3 décembre 2026.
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
