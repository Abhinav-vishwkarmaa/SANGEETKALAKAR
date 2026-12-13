import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import publications from "../data/publications.json";
import Photo from "../components/Photo.jsx";
import { useActions } from "../actions.jsx";
import { useI18n } from "../i18n.jsx";
import { cx } from "../styles/cx.js";
import ui from "../styles/ui.module.css";
import styles from "./Publications.module.css";

export default function Publications() {
  const actions = useActions();
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const requested = params.get("kind");
  const kind = requested === "books" || requested === "journals" ? requested : "all";

  function choose(id) {
    const next = new URLSearchParams(params);
    if (id === "all") next.delete("kind");
    else next.set("kind", id);
    setParams(next, { replace: true });
  }
  const items = useMemo(() => publications.filter((item) => {
    if (kind === "books") return item.source_url.includes("/books");
    if (kind === "journals") return item.source_url.includes("/journals");
    return true;
  }), [kind]);

  return (
    <div className={cx(ui.page, styles.publications)}>
      <div className={ui.intro}>
        <p className={ui.eyebrow}>{t("publications.kicker")}</p>
        <h1>{t("publications.title")}</h1>
        <p className={ui.lede}>{t("publications.count", { n: items.length })}</p>
      </div>
      <div className={ui.tabs}>
        {[["all", "publications.all"], ["books", "publications.books"], ["journals", "publications.journals"]].map(([id, key]) => (
          <button key={id} type="button" className={kind === id ? cx(ui.tab, ui.tabOn) : ui.tab} onClick={() => choose(id)}>{t(key)}</button>
        ))}
      </div>
      <div className={styles.wall}>
        {items.map((item) => (
          <article className={cx(ui.card, ui.book, styles.book)} key={`${item.title}-${item.year}`}>
            <Photo src={item.image} alt={item.title} />
            <h3>{item.title}</h3>
            <p>{item.author}</p>
            <p className={ui.muted}>{[item.year, item.price].filter(Boolean).join(" · ")}</p>
            <button
              type="button"
              onClick={() => actions.form({
                title: t("publications.orderTitle", { title: item.title }),
                message: t("publications.orderMessage", { price: item.price }),
                confirmLabel: t("publications.order"),
                success: t("publications.orderSuccess", { title: item.title }),
                fields: [
                  { name: "name", label: t("publications.name") },
                  { name: "copies", label: t("publications.copies"), type: "number" },
                ],
              })}
            >
              {t("publications.order")}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
