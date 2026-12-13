import { useSearchParams } from "react-router-dom";
import content from "../data/content.json";
import { useActions } from "../actions.jsx";
import { useI18n } from "../i18n.jsx";
import { cx } from "../styles/cx.js";
import ui from "../styles/ui.module.css";
import styles from "./Sections.module.css";

export default function Sections() {
  const names = Object.keys(content.sections);
  const [params, setParams] = useSearchParams();
  const field = params.get("field");
  const active = names.includes(field) ? field : names[0];

  function choose(name) {
    const next = new URLSearchParams(params);
    next.set("field", name);
    setParams(next, { replace: true });
  }
  const actions = useActions();
  const { t, term } = useI18n();

  return (
    <div className={cx(ui.page, styles.sections)}>
      <div className={ui.intro}>
        <p className={ui.eyebrow}>{t("sections.kicker")}</p>
        <h1>{t("sections.title")}</h1>
        <p className={ui.lede}>{t("sections.lede")}</p>
      </div>
      <div className={styles.stage}>
        <div className={cx(ui.tabs, styles.tabs)} role="tablist" aria-label={t("sections.tabs")}>
          {names.map((name, index) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={name === active}
              className={name === active ? cx(ui.tab, ui.tabOn, styles.on) : ui.tab}
              onClick={() => choose(name)}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              {term(name)}
            </button>
          ))}
        </div>
        <article className={cx(ui.panel, styles.panel)}>
          <h2>{term(active)}</h2>
          <p className={ui.prose}>{content.sections[active]}</p>
          <button
            type="button"
            onClick={() => actions.form({
              title: t("sections.followTitle", { name: term(active) }),
              message: t("sections.followMessage"),
              confirmLabel: t("sections.follow"),
              success: t("sections.followSuccess", { name: term(active) }),
              fields: [{ name: "email", label: t("sections.email"), type: "email" }],
            })}
          >
            {t("sections.follow")}
          </button>
        </article>
      </div>
    </div>
  );
}
