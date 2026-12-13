import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import awards from "../data/awardees.json";
import Photo from "../components/Photo.jsx";
import { useActions } from "../actions.jsx";
import { useI18n } from "../i18n.jsx";
import { cx } from "../styles/cx.js";
import ui from "../styles/ui.module.css";
import styles from "./Awards.module.css";

const PAGE = 24;

export default function Awards() {
  const actions = useActions();
  const { t, term } = useI18n();
  const [query, setQuery] = useState("");
  const [params] = useSearchParams();
  const [award, setAward] = useState("");
  const [year, setYear] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  const years = useMemo(() => [...new Set(awards.map((item) => item.year).filter(Boolean))].sort().reverse(), []);
  const categories = useMemo(() => [...new Set(awards.map((item) => item.category).filter(Boolean))].sort(), []);
  const types = useMemo(() => [...new Set(awards.map((item) => item.award).filter(Boolean))], []);
  const typeParam = params.get("type") || "";

  useEffect(() => {
    setAward(types.includes(typeParam) ? typeParam : "");
    setPage(1);
  }, [typeParam, types]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return awards.filter((item) => {
      if (award && item.award !== award) return false;
      if (year && item.year !== year) return false;
      if (category && item.category !== category) return false;
      if (needle && !item.name.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [query, award, year, category]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pages);
  const slice = filtered.slice((current - 1) * PAGE, current * PAGE);

  function change(setter) {
    return (event) => {
      setter(event.target.value);
      setPage(1);
    };
  }

  return (
    <div className={cx(ui.page, styles.awards)}>
      <div className={ui.intro}>
        <p className={ui.eyebrow}>{t("awards.kicker")}</p>
        <h1>{t("awards.title")}</h1>
        <p className={ui.lede}>{t("awards.count", { n: filtered.length })}</p>
      </div>
      <div className={cx(ui.filters, styles.filters)}>
        <input value={query} onChange={change(setQuery)} placeholder={t("awards.search")} aria-label={t("awards.search")} />
        <select value={award} onChange={change(setAward)} aria-label={t("awards.type")}>
          <option value="">{t("awards.allTypes")}</option>
          {types.map((item) => <option key={item} value={item}>{term(item)}</option>)}
        </select>
        <select value={year} onChange={change(setYear)} aria-label={t("awards.year")}>
          <option value="">{t("awards.allYears")}</option>
          {years.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select value={category} onChange={change(setCategory)} aria-label={t("awards.field")}>
          <option value="">{t("awards.allFields")}</option>
          {categories.map((item) => <option key={item} value={item}>{term(item)}</option>)}
        </select>
      </div>
      {slice.length === 0 ? (
        <p className={ui.empty}>{t("awards.empty")}</p>
      ) : (
      <div className={styles.grid}>
        {slice.map((person, index) => (
          <article className={cx(ui.card, ui.person, styles.person)} key={`${person.name}-${person.year}-${index}`}>
            <Photo src={person.image} alt={person.name} />
            <h3>{person.name}</h3>
            <p>{person.year} · {term(person.category)}</p>
            <p className={ui.muted}>{term(person.award)}</p>
            <button
              type="button"
              className="ghost"
              onClick={() => actions.view({
                kicker: term(person.award),
                title: person.name,
                image: person.image,
                lines: [
                  t("awards.yearLine", { year: person.year || "—" }),
                  t("awards.fieldLine", { field: term(person.category) || "—" }),
                  person.profile ? t("awards.profileYes") : t("awards.profileNo"),
                ],
              })}
            >
              {t("awards.profile")}
            </button>
          </article>
        ))}
      </div>
      )}
      <div className={ui.pager}>
        <button type="button" className="ghost" disabled={current <= 1} onClick={() => setPage(current - 1)}>{t("awards.previous")}</button>
        <span>{t("awards.page", { current, pages })}</span>
        <button type="button" className="ghost" disabled={current >= pages} onClick={() => setPage(current + 1)}>{t("awards.next")}</button>
      </div>
    </div>
  );
}
