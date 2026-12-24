// Volet pédagogique des fiches destinations (public : écoles et CFA).
// Ce sont des EXEMPLES, jamais des engagements : aucune entreprise, aucun
// organisme n'est nommé, et la mention PEDAGOGY_NOTICE accompagne l'affichage.
// Le vocabulaire interdit est contrôlé par destinationPedagogy.test.ts.

export interface PedagogyTrack {
  label: string;
  course: string;
  workshop: string;
  visit: string;
}

export const PEDAGOGY_NOTICE =
  "Exemples indicatifs, pouvant évoluer selon la filière, les dates et la taille du groupe. Les visites et les intervenants sont proposés sous réserve de disponibilité.";

export const PEDAGOGY: Record<string, PedagogyTrack[]> = {
  "Montréal": [
    {
      label: "Commerce",
      course: "Relation client à la nord-américaine : service, vente conseil, culture du pourboire et de l’expérience.",
      workshop: "Construire un argumentaire de vente pour un produit français destiné au marché québécois.",
      visit: "Enseigne de détail, coopérative ou marché public : parcours client et merchandising.",
    },
    {
      label: "Gestion",
      course: "Styles de management au Québec : hiérarchie courte, rétroaction, conciliation travail et vie personnelle.",
      workshop: "Étude de cas comparée : organiser une réunion d’équipe en France et au Québec.",
      visit: "PME ou entreprise de services : organisation, recrutement et fidélisation des équipes.",
    },
    {
      label: "Marketing",
      course: "Marketing en contexte bilingue : positionnement, adaptation des messages et cadre linguistique québécois.",
      workshop: "Adapter une campagne française au public montréalais, en équipe, avec restitution orale.",
      visit: "Agence de communication ou studio créatif : d’un brief client à la diffusion.",
    },
    {
      label: "International",
      course: "Échanger avec l’Amérique du Nord : accords commerciaux, codes d’affaires, accès au marché.",
      workshop: "Préparer une fiche d’entrée sur le marché canadien pour une entreprise fictive.",
      visit: "Acteur de l’export, de la logistique ou port : circulation des marchandises.",
    },
  ],
  "Séoul": [
    {
      label: "Commerce",
      course: "Commerce omnicanal en Corée : paiement mobile, livraison rapide, magasins vitrines.",
      workshop: "Relevé terrain dans un quartier marchand : comparer les parcours d’achat avec la France.",
      visit: "Magasin amiral, grand magasin ou concept store : mise en scène de la marque.",
    },
    {
      label: "Gestion",
      course: "Organisation des entreprises coréennes : grands groupes, hiérarchie, rythme de décision.",
      workshop: "Jeu de rôle : conduire une première réunion et remettre un retour à un partenaire coréen.",
      visit: "Entreprise technologique ou de services, ou espace d’innovation : méthodes de travail.",
    },
    {
      label: "Marketing",
      course: "Vague culturelle coréenne : K-beauty, musique, séries et marketing d’influence.",
      workshop: "Décrypter le lancement d’une marque coréenne et proposer sa transposition en Europe.",
      visit: "Showroom de cosmétique, lieu de marque ou studio de contenus.",
    },
    {
      label: "International",
      course: "Travailler avec l’Asie : codes de politesse, négociation, relations entre l’Union européenne et la Corée.",
      workshop: "Préparer une prise de contact commerciale : présentation courte, en anglais, devant le groupe.",
      visit: "District d’affaires ou pôle d’innovation accueillant des entreprises étrangères.",
    },
  ],
  "Séville": [{
    label: "Toutes filières",
    course: "Économie andalouse : tourisme, services, agroalimentaire.",
    workshop: "Concevoir une offre d’accueil pour une clientèle française.",
    visit: "Hôtellerie, commerce local ou producteur agroalimentaire.",
  }],
  "New York": [{
    label: "Toutes filières",
    course: "Pitch et réseau professionnel en anglais des affaires.",
    workshop: "Présenter un projet en deux minutes, puis recevoir un retour.",
    visit: "Commerce amiral, agence ou espace de travail partagé.",
  }],
  "Londres": [{
    label: "Toutes filières",
    course: "Anglais professionnel : e-mails, réunions, relation client.",
    workshop: "Simulation d’entretien et de réunion en anglais.",
    visit: "Commerce, agence ou entreprise de services.",
  }],
  "Malte": [{
    label: "Toutes filières",
    course: "Anglais du tourisme, du commerce et des services.",
    workshop: "Mises en situation d’accueil et de vente en anglais.",
    visit: "Hôtellerie, entreprise de services ou commerce local.",
  }],
  "Maroc": [{
    label: "Toutes filières",
    course: "Management interculturel et échanges entre la France et le Maroc.",
    workshop: "Négocier avec un partenaire fictif en tenant compte des usages locaux.",
    visit: "Entreprise industrielle, de services ou coopérative artisanale.",
  }],
  "Berlin": [{
    label: "Toutes filières",
    course: "Entrepreneuriat et modèles économiques durables.",
    workshop: "Prototyper une idée avec la méthode du canevas de modèle économique.",
    visit: "Startup, espace de travail partagé ou acteur de l’économie circulaire.",
  }],
  "Rome": [{
    label: "Toutes filières",
    course: "Marque « Made in Italy » : qualité, artisanat, valorisation.",
    workshop: "Analyser l’image d’une marque italienne et de son marché.",
    visit: "Atelier artisanal, commerce ou acteur du tourisme.",
  }],
  "Miami": [{
    label: "Toutes filières",
    course: "Commerce entre les Amériques et clientèle multiculturelle.",
    workshop: "Adapter une offre à un public anglophone et hispanophone.",
    visit: "Campus, commerce ou entreprise tournée vers l’international.",
  }],
  "Bucarest": [{
    label: "Toutes filières",
    course: "Transformation numérique et services en Europe centrale.",
    workshop: "Comparer un même métier en Roumanie et en France.",
    visit: "Entreprise du numérique, de services ou pôle créatif.",
  }],
  "Lisbonne": [{
    label: "Toutes filières",
    course: "Tourisme, tech et nouveaux modèles de services.",
    workshop: "Repenser un parcours client dans un quartier en mutation.",
    visit: "Incubateur, acteur touristique ou industrie créative.",
  }],
};
