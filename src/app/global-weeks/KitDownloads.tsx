"use client";

import { useState } from "react";
import styles from "./global-weeks.module.css";

type KitPerson = {
  prenom: string;
  nom: string;
  school: string;
  employer: string;
  opco: string;
};

export default function KitDownloads({ personal, prominent = false }: { personal?: KitPerson | null; prominent?: boolean }) {
  const [note, setNote] = useState("");

  const saveBlob = async (response: Response, filename: string) => {
    if (!response.ok) {
      const payload = await response.json().catch(() => null) as { error?: string } | null;
      throw new Error(payload?.error || "téléchargement");
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const download = async (doc: "kit" | "flyer" | "pptx") => {
    setNote("");
    try {
      if (doc === "kit" && personal?.prenom && personal.nom) {
        const response = await fetch("/global-weeks/documents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prenom: personal.prenom,
            nom: personal.nom,
            etablissement: personal.school,
            employeur: personal.employer,
            opco: personal.opco,
          }),
        });
        await saveBlob(response, "kit-referent-global-weeks.pdf");
        return;
      }
      if (doc === "pptx") {
        const probe = await fetch("/global-weeks/documents?doc=pptx", { redirect: "manual" });
        if (probe.status === 404) {
          setNote("Le PowerPoint (18 Mo) n’est pas encore en ligne. Le PDF et le flyer sont disponibles.");
          return;
        }
        if (probe.type === "opaqueredirect" || (probe.status >= 300 && probe.status < 400)) {
          window.location.assign("/global-weeks/documents?doc=pptx");
          return;
        }
        await saveBlob(probe, "kit-referent-global-weeks.pptx");
        return;
      }
      const response = await fetch(`/global-weeks/documents?doc=${doc}`);
      const names = { kit: "kit-referent-global-weeks.pdf", flyer: "flyer-referent-global-weeks.pdf" };
      await saveBlob(response, names[doc]);
    } catch {
      setNote("Le téléchargement n’a pas abouti. Réessaie dans un instant, ou écris à info@amipanorama.com.");
    }
  };

  return (
    <div className={prominent ? styles.outcomeDownloads : styles.kitDownloads}>
      <button type="button" className={prominent ? "btn-primary" : styles.downloadLink} onClick={() => download("kit")}>{personal?.prenom ? "Kit PDF personnalisé" : "Kit PDF"}</button>
      <button type="button" className={styles.downloadLink} onClick={() => download("pptx")}>Kit PowerPoint</button>
      <button type="button" className={styles.downloadLink} onClick={() => download("flyer")}>Flyer PDF</button>
      {note && <p className={styles.downloadNote}>{note}</p>}
    </div>
  );
}
