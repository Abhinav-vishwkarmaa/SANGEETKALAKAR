import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import content from "../data/content.json";
import { useI18n } from "../i18n.jsx";
import styles from "./Footer.module.css";

const SOCIAL = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/sangeetnatak",
    path: "M14 8h-2V6.5c0-.6.2-1 1.1-1H14V3h-2.2C9.4 3 8.5 4.4 8.5 6.3V8H7v2.5h1.5V17H12v-6.5h2L14 8z",
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/sangeetnatakakademi",
    path: "M7 3h6a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm6 1.6H7A2.4 2.4 0 0 0 4.6 7v6A2.4 2.4 0 0 0 7 15.4h6A2.4 2.4 0 0 0 15.4 13V7A2.4 2.4 0 0 0 13 4.6zM10 7.2A2.8 2.8 0 1 1 7.2 10 2.8 2.8 0 0 1 10 7.2zm0 1.5A1.3 1.3 0 1 0 11.3 10 1.3 1.3 0 0 0 10 8.7zm3.15-2.55a.7.7 0 1 1-.7.7.7.7 0 0 1 .7-.7z",
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@sangeetnatak",
    path: "M17.2 6.4a2 2 0 0 0-1.4-1.4C14.4 4.6 10 4.6 10 4.6s-4.4 0-5.8.4A2 2 0 0 0 2.8 6.4 21 21 0 0 0 2.4 10a21 21 0 0 0 .4 3.6 2 2 0 0 0 1.4 1.4c1.4.4 5.8.4 5.8.4s4.4 0 5.8-.4a2 2 0 0 0 1.4-1.4A21 21 0 0 0 17.6 10a21 21 0 0 0-.4-3.6zM8.6 12.6V7.4L13 10z",
  },
  {
    name: "X",
    href: "https://twitter.com/sangeetnatak",
    path: "M4 4h3.1l3.2 4.4L13.8 4H16l-4.5 5.3L16.2 16h-3.1l-3.5-4.8L6.2 16H4l4.8-5.6z",
  },
];

const EXPLORE = [
  { to: "/about", label: "footer.aboutUs" },
  { to: "/awards", label: "footer.awards" },
  { to: "/centres", label: "footer.centres" },
  { to: "/events", label: "footer.events" },
  { to: "/publications", label: "footer.publications" },
  { to: "/gallery", label: "footer.gallery" },
];

export default function Footer() {
  const { t, term, lang, toggleLang } = useI18n();
  const admin = content.people[0];

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brandCol}>
          <div className={styles.brandRow}>
            <img className={styles.logo} src={logo} alt="" width={56} height={56} />
            <div>
              <strong className={styles.brand}>{t("brand")}</strong>
              <p className={styles.brandTag}>{t("brand.tag")}</p>
            </div>
          </div>
          <p className={styles.blurb}>{t("footer.blurb")}</p>
          <p className={styles.open}>
            <span className={styles.dot} aria-hidden="true" />
            {t("footer.open")}
          </p>
        </div>

        <div className={styles.col}>
          <span className={styles.label}>{t("footer.explore")}</span>
          <ul className={styles.list}>
            {EXPLORE.map((item) => (
              <li key={item.to}>
                <Link to={item.to}>{t(item.label)}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.col}>
          <span className={styles.label}>{t("footer.visit")}</span>
          <ul className={styles.contact}>
            <li>
              <span className={styles.glyph} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11z" />
                  <circle cx="12" cy="10" r="2.4" />
                </svg>
              </span>
              <span>
                {t("footer.place")}
                <br />
                {t("footer.road")}
                <br />
                {t("footer.city")}
              </span>
            </li>
            <li>
              <span className={styles.glyph} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M6.5 4.5h3.2l1.3 4-2 1.2a12 12 0 0 0 5.3 5.3l1.2-2 4 1.3v3.2A2 2 0 0 1 17.5 19.5 13.5 13.5 0 0 1 4.5 6.5a2 2 0 0 1 2-2z" />
                </svg>
              </span>
              <a href="tel:+911123387246">{t("footer.phone")}</a>
            </li>
            <li>
              <span className={styles.glyph} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
                  <path d="m4.5 7.5 7.5 6 7.5-6" />
                </svg>
              </span>
              <a href={`mailto:${t("footer.email")}`}>{t("footer.email")}</a>
            </li>
          </ul>
        </div>

        <div className={styles.col}>
          <span className={styles.label}>{t("footer.admin")}</span>
          <div className={styles.leader}>
            <strong>{admin.name}</strong>
            <span>{term(admin.role)}, {t("brand")}</span>
          </div>
          <span className={styles.label}>{t("footer.social")}</span>
          <div className={styles.social}>
            {SOCIAL.map((item) => (
              <a
                key={item.name}
                className={styles.icon}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                aria-label={item.name}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true" fill="currentColor">
                  <path d={item.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.bar}>
        <p>{t("footer.copy")}</p>
        <div className={styles.barLinks}>
          <Link to="/notices">{t("footer.rti")}</Link>
          <Link to="/contact">{t("footer.privacy")}</Link>
          <Link to="/about">{t("footer.access")}</Link>
          <button type="button" className={styles.langLink} onClick={toggleLang}>
            {lang === "hi" ? "English version" : "हिन्दी संस्करण"}
          </button>
        </div>
      </div>
    </footer>
  );
}
