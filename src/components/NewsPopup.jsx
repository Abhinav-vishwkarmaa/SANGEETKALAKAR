import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import notices from "../data/notices.json";
import { useActions } from "../actions.jsx";
import { useI18n } from "../i18n.jsx";
import { cx } from "../styles/cx.js";
import ui from "../styles/ui.module.css";
import styles from "./NewsPopup.module.css";

const EXIT_MS = 440;

const FIRST_DELAY_MS = 10000;
const REPEAT_MS = 52000;
const DISMISS_COOLDOWN_MS = 20000;
const RECENT_LIMIT = 8;

function noticeId(item) {
  return `${item.kind}::${item.title}::${item.link || ""}`;
}

function parseNoticeDate(item) {
  const meta = item.meta || "";
  const dashed = meta.match(/(\d{2})-(\d{2})-(\d{4})/);
  if (dashed) return Date.parse(`${dashed[3]}-${dashed[2]}-${dashed[1]}`) || 0;
  const dotted = meta.match(/(\d{2})\.(\d{2})\.(\d{4})/);
  if (dotted) return Date.parse(`${dotted[3]}-${dotted[2]}-${dotted[1]}`) || 0;
  return 0;
}

function recentNews() {
  const preferred = notices.filter((item) => item.kind === "Announcement" || item.kind === "Press release");
  const withoutTenders = notices.filter((item) => item.kind !== "Tender");
  const pool = preferred.length ? preferred : (withoutTenders.length ? withoutTenders : notices);
  return [...pool]
    .sort((a, b) => parseNoticeDate(b) - parseNoticeDate(a))
    .slice(0, RECENT_LIMIT);
}

const NEWS_ITEMS = recentNews();

function formatDate(item, locale) {
  const stamp = parseNoticeDate(item);
  if (!stamp) return "";
  return new Date(stamp).toLocaleDateString(locale, { day: "2-digit", month: "short", year: "numeric" });
}

export default function NewsPopup() {
  const actions = useActions();
  const { t, term, lang } = useI18n();
  const [item, setItem] = useState(null);
  const [leaving, setLeaving] = useState(false);
  const indexRef = useRef(0);
  const exitTimer = useRef(0);
  const visibleRef = useRef(false);
  const dismissedRef = useRef({ id: "", at: 0 });
  const dialogOpenRef = useRef(false);
  const showNextRef = useRef(() => {});

  dialogOpenRef.current = Boolean(actions?.dialog);
  visibleRef.current = Boolean(item);

  function pickNext() {
    if (!NEWS_ITEMS.length) return null;
    const now = Date.now();
    const { id: dismissedId, at } = dismissedRef.current;
    for (let step = 0; step < NEWS_ITEMS.length; step += 1) {
      const candidate = NEWS_ITEMS[indexRef.current % NEWS_ITEMS.length];
      indexRef.current = (indexRef.current + 1) % NEWS_ITEMS.length;
      const id = noticeId(candidate);
      const justDismissed = id === dismissedId && now - at < DISMISS_COOLDOWN_MS;
      if (justDismissed) continue;
      return candidate;
    }
    return null;
  }

  function showNext() {
    if (visibleRef.current || dialogOpenRef.current) return;
    const next = pickNext();
    if (next) setItem(next);
  }

  showNextRef.current = showNext;

  function finishDismiss() {
    window.clearTimeout(exitTimer.current);
    setLeaving(false);
    setItem(null);
  }

  function dismiss() {
    if (!item || leaving) return;
    dismissedRef.current = { id: noticeId(item), at: Date.now() };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setItem(null);
      return;
    }
    setLeaving(true);
    window.clearTimeout(exitTimer.current);
    exitTimer.current = window.setTimeout(finishDismiss, EXIT_MS);
  }

  function onAnimationEnd(event) {
    if (event.target !== event.currentTarget || !leaving) return;
    if (!/sheetOut/.test(String(event.animationName))) return;
    finishDismiss();
  }

  useEffect(() => {
    if (!NEWS_ITEMS.length) return undefined;
    let cancelled = false;
    let timer = 0;

    const queue = (delay) => {
      timer = window.setTimeout(() => {
        if (cancelled) return;
        showNextRef.current();
        queue(REPEAT_MS);
      }, delay);
    };

    queue(FIRST_DELAY_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.clearTimeout(exitTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!item) return undefined;
    function onKey(event) {
      if (event.key === "Escape") dismiss();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, leaving]);

  if (!item) return null;

  return (
    <aside
      className={cx(styles.popup, leaving && styles.leaving)}
      role="dialog"
      aria-modal="false"
      aria-labelledby="news-popup-title"
      onAnimationEnd={onAnimationEnd}
    >
      <button className={styles.close} type="button" onClick={dismiss} aria-label={t("common.close")}>×</button>
      <p className={cx(ui.eyebrow, styles.piece)}>{term(item.kind)}</p>
      <h2 id="news-popup-title">{item.title}</h2>
      <p className={cx(ui.muted, styles.piece, styles.meta)}>{formatDate(item, lang === "hi" ? "hi-IN" : "en-IN") || term(item.kind)}</p>
      <div className={cx(styles.row, styles.piece)}>
        <button type="button" className="ghost" onClick={dismiss}>{t("common.close")}</button>
        <Link className="button" to="/notices" onClick={dismiss}>{t("notices.see")}</Link>
      </div>
    </aside>
  );
}
