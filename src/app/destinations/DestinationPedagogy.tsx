import { PEDAGOGY } from "@/data/destinationPedagogy";
import styles from "./pedagogy.module.css";

const ROWS = [
  ["Cours", "course"],
  ["Atelier", "workshop"],
  ["Visite", "visit"],
] as const;

// <details> natif : lisible sans JavaScript, au clavier, et replié sur mobile.
export default function DestinationPedagogy({ city }: { city: string }) {
  const tracks = PEDAGOGY[city];
  if (!tracks) return null;
  const detailed = tracks.length > 1;

  return (
    <div className={styles.block}>
      <h2 className={styles.title}>
        {detailed ? "Volet pédagogique par filière" : "Volet pédagogique"}
      </h2>
      <div className={detailed ? styles.grid : undefined}>
        {tracks.map((track) => (
          <details key={track.label} className={styles.track}>
            <summary className={styles.summary}>
              {detailed ? track.label : "Exemples de cours, d’atelier et de visite"}
              <span className={styles.srOnly}> à {city}</span>
            </summary>
            <dl className={styles.rows}>
              {ROWS.map(([label, key]) => (
                <div key={key}>
                  <dt>{label}</dt>
                  <dd>{track[key]}</dd>
                </div>
              ))}
            </dl>
          </details>
        ))}
      </div>
    </div>
  );
}
