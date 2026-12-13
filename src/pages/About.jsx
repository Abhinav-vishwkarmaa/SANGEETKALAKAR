import { useEffect, useMemo, useRef } from "react";
import content from "../data/content.json";
import { useActions } from "../actions.jsx";
import { useI18n } from "../i18n.jsx";
import { cx } from "../styles/cx.js";
import ui from "../styles/ui.module.css";
import styles from "./About.module.css";

function paragraphs(text) {
  return String(text || "")
    .split(/\n+/)
    .map((part) => part.replace(/^>\s*/, "").trim())
    .filter(Boolean);
}

function aimItems(text) {
  return String(text || "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => /^to\s+/i.test(line))
    .map((line) => line.replace(/^to\s+/i, "").replace(/;+\s*$/, "").replace(/\s*\.\.\.$/, "").trim())
    .map((line) => {
      const cleaned = line.replace(/\s*\.+$/, "");
      return `${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1)}.`;
    });
}

export default function About() {
  const actions = useActions();
  const { t, term } = useI18n();
  const root = useRef(null);
  const overview = useMemo(() => paragraphs(content.about).slice(0, 3), []);
  const aims = useMemo(() => aimItems(content.aims), []);
  const constitution = useMemo(() => paragraphs(content.constitution).slice(0, 2).join(" "), []);

  useEffect(() => {
    const scope = root.current;
    if (!scope) return undefined;
    const nodes = [...scope.querySelectorAll("[data-reveal]")];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((node) => node.classList.add(styles.show));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add(styles.show);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    nodes.forEach((node) => {
      const top = node.getBoundingClientRect().top;
      if (top < window.innerHeight * 0.92) node.classList.add(styles.show);
      else observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className={cx(ui.page, styles.about)} ref={root}>
      <header className={styles.hero} data-reveal>
        <p className={ui.eyebrow}>{t("about.kicker")}</p>
        <h1>{t("about.title")}</h1>
        <p className={styles.lede}>{t("about.lede")}</p>
        <div className={styles.stats}>
          <article className={styles.stat}>
            <strong>1953</strong>
            <span>{t("about.stat.1953")}</span>
          </article>
          <article className={styles.stat}>
            <strong>1961</strong>
            <span>{t("about.stat.1961")}</span>
          </article>
          <article className={styles.stat}>
            <strong>3</strong>
            <span>{t("about.stat.units")}</span>
          </article>
          <article className={styles.stat}>
            <strong>5 yrs</strong>
            <span>{t("about.stat.term")}</span>
          </article>
        </div>
      </header>

      <section className={styles.overview} data-reveal>
        <div className={styles.overviewCopy}>
          <h2>{t("about.overview")}</h2>
          {overview.map((para) => (
            <p key={para.slice(0, 28)}>{para}</p>
          ))}
        </div>
        <aside className={styles.aside}>
          <p className={styles.asideKicker}>{t("about.office")}</p>
          <p className={styles.asidePlace}>{t("about.office.place")}</p>
          <hr className={styles.rule} />
          <p className={styles.asideKicker}>{t("about.units")}</p>
          <ul className={styles.asideList}>
            <li>{t("about.unit.jnmda")}</li>
            <li>{t("about.unit.kathak")}</li>
          </ul>
        </aside>
      </section>

      <section className={styles.aims} data-reveal id="aims">
        <p className={styles.asideKicker}>{t("about.purpose")}</p>
        <h2>{t("about.aims")}</h2>
        <p className={styles.aimsIntro}>{t("about.aims.intro")}</p>
        <ol className={styles.aimGrid}>
          {aims.map((item, index) => (
            <li key={item}>
              <span className={styles.num}>{String(index + 1).padStart(2, "0")}</span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.charter} data-reveal>
        <div className={styles.charterCopy}>
          <p className={styles.kicker}>{t("about.charter")}</p>
          <h2>{t("about.constitution")}</h2>
          <p>{constitution}</p>
        </div>
        <button
          type="button"
          className={styles.cta}
          onClick={() => actions.confirm({
            title: t("about.constitution"),
            message: content.constitution,
            confirmLabel: t("common.done"),
            success: t("common.fallback"),
          })}
        >
          {t("about.readConstitution")}
        </button>
      </section>

      <section className={styles.panel} data-reveal id="people">
        <p className={styles.kicker}>{t("about.kicker")}</p>
        <h2>{t("about.people")}</h2>
        <div className={styles.people}>
          {content.people.map((person) => (
            <article className={styles.plate} key={person.name}>
              <span className={styles.initial} aria-hidden="true">{person.name.replace(/^Dr\.?\s+/i, "").slice(0, 1)}</span>
              <div>
                <h3>{person.name}</h3>
                <p>{term(person.role)}</p>
              </div>
              <button
                type="button"
                className="ghost"
                onClick={() => actions.confirm({
                  title: t("about.noteTitle", { name: person.name }),
                  message: t("about.noteMessage"),
                  confirmLabel: t("about.note"),
                  success: t("about.noteSuccess", { name: person.name }),
                })}
              >
                {t("about.note")}
              </button>
            </article>
          ))}
        </div>
      </section>

      <div className={styles.duo}>
        <article className={cx(styles.panel, styles.sand)} data-reveal id="museum">
          <p className={styles.kicker}>{t("about.museum")}</p>
          <h2>{t("about.museum")}</h2>
          <p className={styles.body}>{paragraphs(content.museum).slice(0, 2).join(" ")}</p>
        </article>
        <article className={styles.panel} data-reveal id="library">
          <p className={styles.kicker}>{t("about.library")}</p>
          <h2>{t("about.library")}</h2>
          <p className={styles.body}>{paragraphs(content.library).slice(0, 2).join(" ")}</p>
          <button
            type="button"
            onClick={() => actions.confirm({
              title: t("about.visitTitle"),
              message: t("about.visitMessage"),
              confirmLabel: t("about.visit"),
              success: t("about.visitSuccess"),
            })}
          >
            {t("about.visit")}
          </button>
        </article>
      </div>
    </div>
  );
}
