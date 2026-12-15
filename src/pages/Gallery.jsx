import { useState } from "react";
import gallery from "../data/gallery.json";
import Photo from "../components/Photo.jsx";
import { useActions } from "../actions.jsx";
import { useI18n } from "../i18n.jsx";
import { cx } from "../styles/cx.js";
import ui from "../styles/ui.module.css";
import dialog from "../components/Dialog.module.css";
import styles from "./Gallery.module.css";

function moveImage(event) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  const shift = new DOMMatrix(getComputedStyle(el).transform);
  const left = rect.left - shift.m41;
  const top = rect.top - shift.m42;
  const width = el.offsetWidth;
  const height = el.offsetHeight;
  if (!width || !height) return;
  const x = Math.min(1, Math.max(0, (event.clientX - left) / width));
  const y = Math.min(1, Math.max(0, (event.clientY - top) / height));
  el.style.setProperty("--px", x.toFixed(4));
  el.style.setProperty("--py", y.toFixed(4));
}

function resetImage(event) {
  event.currentTarget.style.removeProperty("--px");
  event.currentTarget.style.removeProperty("--py");
}

export default function Gallery() {
  const actions = useActions();
  const { t } = useI18n();
  const [active, setActive] = useState(null);

  return (
    <div className={cx(ui.page, styles.gallery)}>
      <div className={ui.intro}>
        <p className={ui.eyebrow}>{t("gallery.kicker")}</p>
        <h1>{t("gallery.title")}</h1>
        <p className={ui.lede}>{t("gallery.count", { n: gallery.length })}</p>
      </div>
      <div className={styles.grid}>
        {gallery.map((item) => (
          <button
            type="button"
            className={styles.item}
            key={item.url}
            onClick={() => setActive(item)}
            onMouseMove={moveImage}
            onMouseLeave={resetImage}
          >
            <Photo src={item.url} alt={t("gallery.photo")} />
          </button>
        ))}
      </div>
      {active ? (
        <div className={dialog.overlay} onClick={() => setActive(null)} role="presentation">
          <div className={cx(dialog.dialog, dialog.wide)} role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <button className={dialog.close} type="button" onClick={() => setActive(null)} aria-label={t("common.close")}>×</button>
            <Photo src={active.url} alt={t("gallery.photo")} className={dialog.image} />
            <h2>{t("gallery.photo")}</h2>
            <div className={dialog.row}>
              <button type="button" className="ghost" onClick={() => setActive(null)}>{t("common.close")}</button>
              <button
                type="button"
                onClick={() => {
                  setActive(null);
                  actions.finish(t("gallery.saved"));
                }}
              >
                {t("gallery.save")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
