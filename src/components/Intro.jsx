import { useEffect, useState } from "react";
import logo from "../assets/logo.png";
import { useI18n } from "../i18n.jsx";
import { cx } from "../styles/cx.js";
import styles from "./Intro.module.css";

const SEEN = "sk-intro";

export default function Intro() {
  const { t } = useI18n();
  const [phase, setPhase] = useState("off");

  useEffect(() => {
    if (phase === "off") return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [phase]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    if (sessionStorage.getItem(SEEN)) return undefined;
    setPhase("in");
    const lift = window.setTimeout(() => setPhase("out"), 2100);
    const done = window.setTimeout(() => {
      sessionStorage.setItem(SEEN, "1");
      setPhase("off");
    }, 2850);
    return () => {
      window.clearTimeout(lift);
      window.clearTimeout(done);
    };
  }, []);

  if (phase === "off") return null;

  return (
    <div className={phase === "out" ? cx(styles.curtain, styles.lift) : styles.curtain}>
      <img className={styles.mark} src={logo} alt="" width={96} height={96} />
      <p className={styles.name}>{t("brand")}</p>
      <div className={styles.line} aria-hidden="true" />
      <p className={styles.tag}>{t("brand.tag")}</p>
    </div>
  );
}
