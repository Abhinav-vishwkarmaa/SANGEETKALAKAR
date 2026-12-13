import content from "../data/content.json";
import { useActions } from "../actions.jsx";
import { useI18n } from "../i18n.jsx";
import { cx } from "../styles/cx.js";
import ui from "../styles/ui.module.css";
import styles from "./Centres.module.css";

export default function Centres() {
  const actions = useActions();
  const { t } = useI18n();
  return (
    <div className={cx(ui.page, styles.centres)}>
      <div className={ui.intro}>
        <p className={ui.eyebrow}>{t("centres.kicker")}</p>
        <h1>{t("centres.title")}</h1>
        <p className={ui.lede}>{t("centres.lede")}</p>
      </div>
      <div className={styles.list}>
        {content.centres.map((centre) => (
          <article className={styles.row} id={centre.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")} key={centre.name}>
            <h2>{centre.name}</h2>
            <p className={ui.prose}>{centre.text}</p>
            <button
              type="button"
              onClick={() => actions.form({
                title: t("centres.visitTitle", { name: centre.name }),
                message: t("centres.visitMessage"),
                confirmLabel: t("centres.visit"),
                success: t("centres.visitSuccess", { name: centre.name }),
                fields: [
                  { name: "name", label: t("centres.name") },
                  { name: "date", label: t("centres.date"), type: "date" },
                ],
              })}
            >
              {t("centres.visit")}
            </button>
          </article>
        ))}
      </div>
      <article className={cx(ui.panel, styles.grants)} id="grants">
        <h2>{t("centres.grants")}</h2>
        <p className={ui.prose}>{content.grants}</p>
        <button
          type="button"
          onClick={() => actions.form({
            title: t("centres.applyTitle"),
            message: t("centres.applyMessage"),
            confirmLabel: t("centres.apply"),
            success: t("centres.applySuccess"),
            fields: [
              { name: "org", label: t("centres.org") },
              { name: "purpose", label: t("centres.purpose"), type: "textarea" },
            ],
          })}
        >
          {t("centres.apply")}
        </button>
      </article>
    </div>
  );
}
