import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import logo from "../assets/logo.png";
import { useActions } from "../actions.jsx";
import { useI18n } from "../i18n.jsx";
import { cx } from "../styles/cx.js";
import styles from "./Header.module.css";

const SECTIONS = ["Music", "Dance", "Drama", "Puppetry", "Folk and Tribal", "Documentation"];
const UNITS = [
  "Jawaharlal Nehru Manipur Dance Academy",
  "Kathak Kendra",
  "Rabindra Rangshala",
];
const KENDRAS = [
  "Sattriya Kendra",
  "Kutiyattam Kendra",
  "Chhau Kendra",
  "North-East Centre",
  "Documentation Centre",
];
const AWARD_TYPES = [
  "Sangeet Natak Akademi Fellowship (Ratna Sadasya)",
  "Sangeet Natak Akademi Award (Akademi Puraskar)",
  "Sangeet Natak Akademi Yuva Puraskar",
  "Sangeet Natak Akademi Amrit Awards",
];

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function exactMatch(to, location) {
  const url = new URL(to, "http://local");
  if (url.pathname !== location.pathname) return false;
  if (url.hash) return location.hash === url.hash;
  if (url.search) {
    const have = new URLSearchParams(location.search);
    for (const [key, value] of url.searchParams) {
      if (have.get(key) !== value) return false;
    }
    return true;
  }
  return !location.hash && !location.search;
}

function isActive(item, location) {
  if (item.children?.some((child) => isActive(child, location))) return true;
  return exactMatch(item.to, location);
}

function NavBranch({ item, depth, openPath, setOpenPath, close, hidden }) {
  const location = useLocation();
  const { t } = useI18n();
  const expanded = openPath[depth] === item.id;
  const active = isActive(item, location);
  const desktopQuery = "(min-width: 1101px)";

  function reveal() {
    setOpenPath((path) => {
      const next = path.slice(0, depth);
      if (item.children) next[depth] = item.id;
      return next;
    });
  }

  function hide(event) {
    if (depth !== 0) return;
    if (event.relatedTarget && event.currentTarget.contains(event.relatedTarget)) return;
    setOpenPath([]);
  }

  return (
    <li
      className={cx(styles.item, expanded && styles.itemOpen, hidden && styles.drawerOnly)}
      onMouseEnter={() => {
        if (window.matchMedia(desktopQuery).matches) reveal();
      }}
      onMouseLeave={(event) => {
        if (window.matchMedia(desktopQuery).matches) hide(event);
      }}
      onFocus={(event) => {
        if (event.target.closest("[data-caret]")) return;
        if (window.matchMedia(desktopQuery).matches && item.children) reveal();
      }}
      onBlur={(event) => {
        if (window.matchMedia(desktopQuery).matches) hide(event);
      }}
    >
      <div className={styles.row}>
        <NavLink
          to={item.to}
          end={item.to === "/"}
          className={active ? cx(styles.link, styles.linkOn) : styles.link}
          onClick={close}
        >
          <span className={styles.linkText}>
            <span>{item.label}</span>
            {item.hint ? <small>{item.hint}</small> : null}
          </span>
        </NavLink>
        {item.children ? (
          <button
            type="button"
            data-caret=""
            className={depth ? cx(styles.caret, styles.caretSide) : styles.caret}
            aria-expanded={expanded}
            aria-label={t("nav.submenu")}
            onClick={(event) => {
              event.stopPropagation();
              if (expanded) setOpenPath((path) => path.slice(0, depth));
              else reveal();
            }}
          />
        ) : null}
      </div>
      {item.children ? (
        <div className={styles.drop}>
          <ul className={styles.panel}>
            {item.children.map((child) => (
              <NavBranch key={child.id} item={child} depth={depth + 1} openPath={openPath} setOpenPath={setOpenPath} close={close} />
            ))}
          </ul>
        </div>
      ) : null}
    </li>
  );
}

export default function Header() {
  const actions = useActions();
  const navigate = useNavigate();
  const { t, term, lang, toggleLang } = useI18n();
  const [open, setOpen] = useState(false);
  const [openPath, setOpenPath] = useState([]);

  const tree = [
    {
      id: "about",
      label: t("nav.about"),
      to: "/about",
      children: [
        { id: "about-overview", label: t("nav.overview"), to: "/about" },
        { id: "aims", label: t("about.aims"), to: "/about#aims" },
        { id: "museum", label: t("about.museum"), to: "/about#museum" },
        { id: "library", label: t("about.library"), to: "/about#library" },
        { id: "people", label: t("about.people"), to: "/about#people" },
      ],
    },
    {
      id: "awards",
      label: t("nav.awards"),
      to: "/awards",
      children: [
        { id: "awards-all", label: t("awards.allTypes"), to: "/awards" },
        ...AWARD_TYPES.map((name) => ({
          id: slug(name),
          label: term(name),
          to: `/awards?type=${encodeURIComponent(name)}`,
        })),
      ],
    },
    {
      id: "sections",
      label: t("nav.sections"),
      to: "/sections",
      children: SECTIONS.map((name) => ({
        id: slug(name),
        label: term(name),
        to: `/sections?field=${encodeURIComponent(name)}`,
      })),
    },
    {
      id: "centres",
      label: t("nav.centres"),
      to: "/centres",
      children: [
        {
          id: "units",
          label: t("nav.units"),
          to: `/centres#${slug(UNITS[0])}`,
          children: UNITS.map((name) => ({
            id: slug(name),
            label: name,
            to: `/centres#${slug(name)}`,
          })),
        },
        {
          id: "kendras",
          label: t("nav.kendras"),
          to: `/centres#${slug(KENDRAS[0])}`,
          children: KENDRAS.map((name) => ({
            id: slug(name),
            label: name,
            to: `/centres#${slug(name)}`,
          })),
        },
        { id: "grants", label: t("centres.grants"), to: "/centres#grants" },
      ],
    },
    { id: "events", label: t("nav.events"), to: "/events" },
    {
      id: "publications",
      label: t("nav.publications"),
      to: "/publications",
      children: [
        { id: "titles", label: t("publications.all"), to: "/publications" },
        { id: "books", label: t("publications.books"), to: "/publications?kind=books" },
        { id: "journals", label: t("publications.journals"), to: "/publications?kind=journals" },
      ],
    },
    { id: "gallery", label: t("nav.gallery"), to: "/gallery" },
    { id: "notices", label: t("nav.notices"), to: "/notices" },
    { id: "contact", label: t("nav.contact"), to: "/contact" },
  ];

  const utilityIds = new Set(["publications", "notices", "contact"]);
  const primary = tree.filter((item) => !utilityIds.has(item.id));
  const utility = tree.filter((item) => utilityIds.has(item.id));

  function close() {
    setOpen(false);
    setOpenPath([]);
  }

  function nominate() {
    close();
    actions.form({
      kicker: t("nominate.kicker"),
      title: t("nominate.title"),
      message: t("nominate.message"),
      confirmLabel: t("nominate.confirm"),
      success: t("nominate.success"),
      fields: [
        { name: "artist", label: t("nominate.artist") },
        {
          name: "field",
          label: t("nominate.field"),
          type: "select",
          options: ["Music", "Dance", "Drama", "Puppetry", "Folk and Tribal"].map((value) => ({
            value,
            label: term(value),
          })),
        },
        { name: "note", label: t("nominate.note"), type: "textarea" },
      ],
    });
  }

  function register() {
    close();
    actions.form({
      kicker: t("register.kicker"),
      title: t("register.title"),
      message: t("register.message"),
      confirmLabel: t("register.confirm"),
      success: t("register.success"),
      fields: [
        { name: "name", label: t("register.name") },
        { name: "form", label: t("register.form") },
        { name: "state", label: t("register.state") },
      ],
    });
  }

  function enquire() {
    close();
    navigate("/contact");
  }

  return (
    <header className={styles.header}>
      <div className={styles.utility}>
        <p>{t("brand.tag")}</p>
        <div className={styles.utilityLinks}>
          {utility.map((item) => (
            <NavLink key={item.id} to={item.to} onClick={close}>{item.label}</NavLink>
          ))}
        </div>
      </div>
      <div className={styles.bar}>
        <NavLink to="/" className={styles.wordmark} onClick={close}>
          <img className={styles.mark} src={logo} alt="" width={48} height={48} />
          <span className={styles.text}>
            <span className={styles.name}>{t("brand")}</span>
            <small>{t("brand.sub")}</small>
          </span>
        </NavLink>
        <nav id="site-nav" className={open ? cx(styles.nav, styles.navOpen) : styles.nav} aria-label={t("nav.label")}>
          <ul className={styles.list}>
            {primary.map((item) => (
              <NavBranch key={item.id} item={item} depth={0} openPath={openPath} setOpenPath={setOpenPath} close={close} />
            ))}
            {utility.map((item) => (
              <NavBranch key={item.id} item={item} depth={0} openPath={openPath} setOpenPath={setOpenPath} close={close} hidden />
            ))}
          </ul>
          <div className={styles.actions}>
            <button type="button" onClick={nominate}>{t("action.nominate")}</button>
            <button type="button" className="alt" onClick={register}>{t("action.register")}</button>
            <button type="button" className="ghost" onClick={enquire}>{t("action.enquire")}</button>
          </div>
        </nav>
        <div className={styles.tools}>
          <button type="button" className={styles.cta} onClick={enquire}>{t("action.enquire")}</button>
          <button type="button" className={styles.menu} onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="site-nav">
            {open ? t("menu.close") : t("menu.open")}
          </button>
          <button type="button" className={styles.lang} onClick={toggleLang} aria-label={t("lang.switchLabel")}>
            <span aria-hidden="true">{lang === "hi" ? "A" : "अ"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
