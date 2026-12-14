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
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parseDate(value) {
  const [day, month, year] = value.split("-").map(Number);
  return { day, month: month - 1, year };
}

function dateKey(year, month, day) {
  return `${String(day).padStart(2, "0")}-${String(month + 1).padStart(2, "0")}-${year}`;
}

function monthCells(year, month) {
  const start = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: start }, () => null);
  for (let day = 1; day <= count; day += 1) cells.push(day);
  while (cells.length % 7) cells.push(null);
  return cells;
}

function openingMonth(list) {
  const first = list[0];
  if (!first) return { year: 2026, month: 5 };
  const parsed = parseDate(first.date);
  return { year: parsed.year, month: parsed.month };
}

export default function Events() {
  const actions = useActions();
  const { t, term, month, lang } = useI18n();
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("all");
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState(null);
  const [selected, setSelected] = useState("");
  const [cursor, setCursor] = useState(() => openingMonth(events));
  const locale = lang === "hi" ? "hi-IN" : "en-IN";

  const years = useMemo(
    () => [...new Set(events.map((item) => item.date.slice(-4)))],
    [],
  );

  const pool = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return events.filter((item) => {
      const yearOk = year === "all" || item.date.endsWith(year);
      return yearOk && (!needle || item.title.toLowerCase().includes(needle));
    });
  }, [query, year]);

  const byDate = useMemo(() => {
    const map = new Map();
    pool.forEach((item) => {
      const list = map.get(item.date) || [];
      list.push(item);
      map.set(item.date, list);
    });
    return map;
  }, [pool]);

  const activeDate = selected && byDate.has(selected) ? selected : "";
  const filtered = activeDate ? byDate.get(activeDate) : pool;
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pages);
  const slice = activeDate ? filtered : filtered.slice((current - 1) * PAGE, current * PAGE);
  const cells = monthCells(cursor.year, cursor.month);
  const monthTitle = new Date(cursor.year, cursor.month, 1).toLocaleDateString(locale, { month: "long", year: "numeric" });
  const weekdays = Array.from({ length: 7 }, (_, index) => {
    const stamp = new Date(2024, 0, 7 + index);
    return stamp.toLocaleDateString(locale, { weekday: "short" });
  });
  const spotlight = picked && filtered.some((item) => item.id === picked.id)
    ? picked
    : filtered[0] || null;
  const kind = eventKind(spotlight);

  useEffect(() => {
    setPicked(null);
  }, [query, year, page, activeDate]);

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
    setSelected("");
    const list = next === "all" ? events : events.filter((item) => item.date.endsWith(next));
    setCursor(openingMonth(list));
  }

  function shiftMonth(delta) {
    setCursor((current) => {
      const next = new Date(current.year, current.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  function pickDate(key) {
    setSelected((current) => (current === key ? "" : key));
    setPage(1);
    setPicked(null);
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

      <section className={styles.calendar} aria-label={t("events.calendar")}>
        <div className={styles.calHead}>
          <h2 className={styles.calTitle}>{monthTitle}</h2>
          <div className={styles.calNav}>
            <button type="button" onClick={() => shiftMonth(-1)} aria-label={t("events.prevMonth")}>‹</button>
            <button type="button" onClick={() => shiftMonth(1)} aria-label={t("events.nextMonth")}>›</button>
          </div>
        </div>
        <div className={styles.week} aria-hidden="true">
          {weekdays.map((label, index) => <span key={index}>{label}</span>)}
        </div>
        <div className={styles.days} role="grid">
          {cells.map((day, index) => {
            if (!day) return <span className={styles.blank} key={`blank-${index}`} />;
            const key = dateKey(cursor.year, cursor.month, day);
            const count = byDate.get(key)?.length || 0;
            const on = activeDate === key;
            const dateLabel = `${day} ${month(MONTHS[cursor.month])} ${cursor.year}`;
            const label = count === 1
              ? t("events.dayOne", { date: dateLabel })
              : t("events.dayLabel", { date: dateLabel, n: count });
            return (
              <button
                key={key}
                type="button"
                role="gridcell"
                className={on ? cx(styles.day, styles.dayHas, styles.dayOn) : count ? cx(styles.day, styles.dayHas) : styles.day}
                disabled={!count}
                aria-pressed={on}
                aria-label={label}
                onClick={() => pickDate(key)}
              >
                {day}
                {count ? <span className={styles.mark} aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
        {activeDate ? (
          <button type="button" className={styles.clear} onClick={() => setSelected("")}>{t("events.clearDate")}</button>
        ) : null}
      </section>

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
          {!activeDate && pages > 1 ? (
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
