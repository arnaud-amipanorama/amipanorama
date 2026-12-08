import type { Metadata } from "next";
import PublicSimulator from "./PublicSimulator";

const description =
  "Estimation indicative d’un séjour Global Weeks, pour toi ou pour un groupe. D’après nos informations, une aide existe pour les alternants. AMI Panorama monte le dossier avec toi.";

export const metadata: Metadata = {
  title: "Estimer mon séjour Global Weeks",
  description,
  alternates: { canonical: "/global-weeks/simulateur" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Estimer mon séjour Global Weeks",
    description,
    url: "/global-weeks/simulateur",
    type: "website",
    locale: "fr_FR",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "AMI Panorama, mobilité internationale" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Estimer mon séjour Global Weeks",
    description,
  },
};

export default function PublicSimulatorPage() {
  return <PublicSimulator />;
}
