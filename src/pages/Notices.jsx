import { useState } from "react";
import notices from "../data/notices.json";
import { useActions } from "../actions.jsx";
import { useI18n } from "../i18n.jsx";
import { cx } from "../styles/cx.js";
import ui from "../styles/ui.module.css";
import styles from "./Notices.module.css";

export default function Notices() {
  const actions = useActions();
  const { t, term } = useI18n();
  const [kind, setKind] = useState("All");
  const kinds = ["All", ...new Set(notices.map((item) => item.kind))];
  const items = notices.filter((item) => kind === "All" || item.kind === kind);

  return (
    <div className={cx(ui.page, styles.notices)}>
      <div className={ui.intro}>
        <p className={ui.eyebrow}>{t("notices.kicker")}</p>
        <h1>{t("notices.title")}</h1>
        <p className={ui.lede}>{t("notices.count", { n: items.length })}</p>
      </div>
      <div className={ui.tabs}>
        {kinds.map((item) => (
          <button key={item} type="button" className={kind === item ? cx(ui.tab, ui.tabOn) : ui.tab} onClick={() => setKind(item)}>
            {item === "All" ? t("notices.all") : term(item)}
          </button>
        ))}
      </div>
      {items.length === 0 ? (
        <p className={ui.empty}>{t("notices.empty")}</p>
      ) : (
      <div className={styles.list}>
        {items.map((item) => (
          <article className={styles.row} key={`${item.kind}-${item.title}`}>
            <div className={styles.kind}><span>{term(item.kind)}</span></div>
            <div>
              <h2>{item.title}</h2>
              <p>{item.meta}</p>
            </div>
            <button
              type="button"
              onClick={() => actions.confirm({
                title: item.title,
                message: t("notices.message"),
                confirmLabel: t("notices.open"),
                success: t("notices.success"),
              })}
            >
              {t("notices.open")}
            </button>
          </article>
        ))}
      </div>
      )}
    </div>
  );
}
