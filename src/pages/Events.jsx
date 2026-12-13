import { useEffect, useMemo, useState } from "react";
import events from "../data/events.json";
import Photo from "../components/Photo.jsx";
import { useActions } from "../actions.jsx";
import { eventKind } from "../eventKind.js";
import { useI18n } from "../i18n.jsx";
import { cx } from "../styles/cx.js";
import ui from "../styles/ui.module.css";
import styles from "./Events.module.css";

const PAGE = 6;

export default function Events() {
  const actions = useActions();
  const { t, term, month } = useI18n();
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("all");
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState(null);

  const years = useMemo(
    () => [...new Set(events.map((item) => item.date.slice(-4)))],
    [],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return events.filter((item) => {
      const yearOk = year === "all" || item.date.endsWith(year);
      return yearOk && (!needle || item.title.toLowerCase().includes(needle));
    });
  }, [query, year]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pages);
  const slice = filtered.slice((current - 1) * PAGE, current * PAGE);
  const spotlight = picked && filtered.some((item) => item.id === picked.id)
    ? picked
    : filtered[0] || null;
  const kind = eventKind(spotlight);

  useEffect(() => {
    setPicked(null);
  }, [query, year, page]);

  function reserve(event) {
    actions.confirm({
      title: t("events.reserveTitle", { title: event.title }),
      message: t("events.reserveMessage", { detail: event.detail }),
      confirmLabel: t("home.reserve"),
      success: t("events.reserveSuccess", { title: event.title }),
    });
  }

  function pickYear(next) {
    setYear(next);
    setPage(1);
  }

  return (
    <div className={cx(ui.page, styles.events)}>
      <div className={styles.intro}>
        <p className={ui.eyebrow}>{t("events.kicker")}</p>
        <h1>{t("events.title")}</h1>
        <p className={ui.lede}>{t("events.count", { n: filtered.length })}</p>
      </div>

      <input
        className={styles.search}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setPage(1);
        }}
        placeholder={t("events.search")}
        aria-label={t("events.search")}
      />

      <div className={styles.years} role="tablist" aria-label={t("events.kicker")}>
        <button type="button" className={year === "all" ? cx(styles.year, styles.yearOn) : styles.year} onClick={() => pickYear("all")}>
          {t("events.all")}
        </button>
        {years.map((item) => (
          <button key={item} type="button" className={year === item ? cx(styles.year, styles.yearOn) : styles.year} onClick={() => pickYear(item)}>
            {item}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className={ui.empty}>{t("events.empty")}</p>
      ) : (
        <>
          {spotlight ? (
            <article
              className={styles.feature}
              key={spotlight.id}
              data-kind={kind.id}
              style={{ "--feature-image": `url("${kind.image}")` }}
            >
              <Photo src={kind.image} alt={kind.label} className={styles.featureBg} />
              <div className={styles.featureShade} aria-hidden="true" />
              <div className={styles.featureMark} aria-hidden="true">
                <span>{kind.glyph}</span>
                <small>{term(kind.label)}</small>
              </div>
              <div className={styles.featureCopy}>
                <p className={styles.kicker}>{t("events.nextUp")} · {term(kind.label)}</p>
                <p className={styles.featureDate}>{month(spotlight.month)} {spotlight.day}</p>
                <h2>{spotlight.title}</h2>
                <p>{spotlight.detail}</p>
                <button type="button" onClick={() => reserve(spotlight)}>{t("home.reserve")}</button>
              </div>
            </article>
          ) : null}
          <div className={styles.grid}>
            {slice.map((event) => {
              const itemKind = eventKind(event);
              const active = spotlight?.id === event.id;
              return (
                <article
                  className={active ? cx(styles.card, styles.cardOn) : styles.card}
                  key={event.id}
                  onClick={() => setPicked(event)}
                  onKeyDown={(press) => {
                    if (press.key === "Enter" || press.key === " ") {
                      press.preventDefault();
                      setPicked(event);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-pressed={active}
                >
                  <div className={styles.date}>
                    <strong>{event.day}</strong>
                    <span>{month(event.month)}</span>
                  </div>
                  <div className={styles.copy}>
                    <p className={styles.cardKind}>{term(itemKind.label)}</p>
                    <h2>{event.title}</h2>
                    <p>{event.detail}</p>
                    <button
                      type="button"
                      className="ghost"
                      onClick={(click) => {
                        click.stopPropagation();
                        reserve(event);
                      }}
                    >
                      {t("home.reserve")}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          {pages > 1 ? (
            <div className={styles.pager}>
              <button type="button" className="ghost" disabled={current <= 1} onClick={() => setPage(current - 1)}>{t("events.previous")}</button>
              <span>{t("events.page", { n: current, total: pages })}</span>
              <button type="button" className="ghost" disabled={current >= pages} onClick={() => setPage(current + 1)}>{t("events.nextPage")}</button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
