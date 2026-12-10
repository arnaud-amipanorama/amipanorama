"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { socialLinks } from "@/data/social";
import { citizenshipHref } from "@/data/europeanCitizenship";

export default function Footer() {
  const pathname = usePathname();
  const onEnglish = pathname.startsWith("/en/");
  // « Canada · Timezone EST » ne situe pas AMI Panorama pour un alternant
  // qui regarde plusieurs destinations. Le footer est partagé : on la garde ailleurs.
  const showCanadaTimezone = pathname !== "/global-weeks";
  return (
    <footer style={{
      background: "var(--navy)",
      padding: "64px 24px 36px",
      position: "relative", zIndex: 10,
    }}>
      {/* Subtle top accent line */}
      <div style={{
        position: "absolute", top: 0, left: 24, right: 24, height: 1,
        background: "linear-gradient(90deg, transparent, rgba(36,71,143,0.5), rgba(27,61,136,0.4), transparent)",
      }} />

      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr", gap: 48, marginBottom: 56 }}
          className="footer-grid">

          {/* Brand */}
          <div>
            <div style={{ marginBottom: 20 }}>
              <Image
                src="/Assets/Brand/ami-logo-white.png"
                alt="AMI Panorama"
                width={205}
                height={100}
                style={{ height: 32, width: "auto", objectFit: "contain", opacity: 0.95 }}
              />
            </div>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", lineHeight: 1.75, maxWidth: 240 }}>
              Programmes de mobilité internationale clé en main pour les CFA, les écoles et les établissements de formation.
            </p>
            <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
              {socialLinks.map(({ label, href }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                  className="footer-link"
                  style={{
                    fontSize: 11, fontWeight: 500, color: "rgba(255,255,255,0.45)",
                    padding: "6px 12px", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6,
                  }}>{label}</a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", marginBottom: 18 }}>Navigation</p>
            {([
              ["Accueil", "/"],
              ["Global Weeks", "/global-weeks"],
              [onEnglish ? "European citizenship" : "Citoyenneté européenne", citizenshipHref(pathname)],
              ["Simulateur", "/global-weeks/simulateur"],
              ["Notre programme", "/notre-programme"],
              ["Destinations", "/destinations"],
              ["À propos", "/a-propos"],
              ["Contact", "/contact"],
            ] as [string, string][]).map(([label, href]) => (
              <div key={href} style={{ marginBottom: 11 }}>
                <Link href={href} className="footer-link" style={{ fontSize: 13, color: "rgba(255,255,255,0.55)" }}>
                  {label}
                </Link>
              </div>
            ))}
          </div>

          {/* Destinations */}
          <div>
            <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", marginBottom: 18 }}>Destinations</p>
            {[
              { label: "Montréal", flag: "🇨🇦" },
              { label: "New York", flag: "🇺🇸" },
              { label: "Séville", flag: "🇪🇸" },
              { label: "Londres", flag: "🇬🇧" },
              { label: "Maroc", flag: "🇲🇦" },
              { label: "Séoul", flag: "🇰🇷" },
            ].map(({ label, flag }) => (
              <div key={label} style={{ marginBottom: 11 }}>
                <Link href="/destinations" className="footer-link" style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 14 }}>{flag}</span>{label}
                </Link>
              </div>
            ))}
          </div>

          {/* Contact */}
          <div>
            <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", marginBottom: 18 }}>Contact</p>
            <Link href="/contact" className="btn-primary" style={{ padding: "11px 20px", fontSize: 13, marginBottom: 20, display: "inline-flex" }}>
              Demander un programme
            </Link>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>info@amipanorama.com</p>
              {showCanadaTimezone && (
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>Canada · Timezone EST</p>
              )}
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>Réponse rapide et personnalisée</p>
              <Link href="/global-weeks/simulateur" className="footer-link" style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 8 }}>
                Estimer un séjour Global Weeks
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{
          borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 24,
          display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12,
        }}>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.3)" }}>
            © {new Date().getFullYear()} AMI Panorama. Tous droits réservés.
          </p>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            {[
              { label: "Mentions légales", href: "/mentions-legales" },
              { label: "Conditions générales", href: "/conditions-generales" },
              { label: "Confidentialité", href: "/politique-de-confidentialite" },
              { label: "Cookies", href: "/politique-cookies" },
              { label: "Concours photo", href: "/reglement-concours-photo" },
            ].map(({ label, href }) => (
              <Link key={href} href={href} className="footer-link" style={{ fontSize: 12, color: "rgba(255,255,255,0.3)" }}>
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .footer-grid { grid-template-columns: 1fr 1fr !important; gap: 36px !important; }
        }
        @media (max-width: 480px) {
          .footer-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </footer>
  );
}
