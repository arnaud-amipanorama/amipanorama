import type { Metadata } from "next";
import ContactForm from "./ContactForm";
import { contactDestinations, contactTopics } from "./options";
import { requestMessage } from "@/data/programs";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Décrivez votre projet en quelques lignes. Nous revenons vers vous rapidement avec un premier cadrage adapté à votre projet.",
};

type ContactSearch = {
  objet?: string | string[];
  destination?: string | string[];
  programme?: string | string[];
  jours?: string | string[];
  certificat?: string | string[];
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<ContactSearch> }) {
  const params = await searchParams;
  const topic = first(params.objet);
  const destination = first(params.destination);
  const message = requestMessage(destination, first(params.programme), first(params.jours), first(params.certificat) === "1");
  return (
    <ContactForm
      key={message}
      initialMessage={message}
      initialTopic={contactTopics.includes(topic) ? topic : ""}
      initialDestination={contactDestinations.includes(destination) ? destination : ""}
    />
  );
}
