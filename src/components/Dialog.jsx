import { useEffect, useState } from "react";
import { useActions } from "../actions.jsx";
import { useI18n } from "../i18n.jsx";
import { cx } from "../styles/cx.js";
import ui from "../styles/ui.module.css";
import styles from "./Dialog.module.css";

const EXIT_MS = 400;

function optionValue(option) {
  return typeof option === "string" ? option : option.value;
}

function optionLabel(option) {
  return typeof option === "string" ? option : option.label;
}

export default function Dialog() {
  const actions = useActions();
  const { t } = useI18n();
  const dialog = actions.dialog;
  const [shown, setShown] = useState(null);
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState({});

  useEffect(() => {
    if (!dialog) {
      setOpen(false);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setShown(null);
        return undefined;
      }
      const timer = window.setTimeout(() => setShown(null), EXIT_MS);
      return () => window.clearTimeout(timer);
    }
    setShown(dialog);
    setValues({});
    setOpen(true);
    return undefined;
  }, [dialog]);

  if (!shown) return null;

  function update(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function submit(event) {
    event.preventDefault();
    const label = shown.success || t("common.fallback");
    setValues({});
    actions.finish(label);
  }

  return (
    <div className={cx(styles.overlay, !open && styles.leaving)} onClick={actions.close} role="presentation">
      <div className={styles.dialog} role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <button className={styles.close} type="button" onClick={actions.close} aria-label={t("common.close")}>×</button>
        <p className={ui.eyebrow}>{shown.kicker || t("common.preview")}</p>
        <h2>{shown.title}</h2>
        {shown.message ? <p className={ui.lede}>{shown.message}</p> : null}
        {shown.kind === "view" && shown.image ? (
          <img className={styles.image} src={shown.image} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} />
        ) : null}
        {shown.kind === "view" && shown.lines ? (
          <ul className={styles.list}>
            {shown.lines.map((line) => <li key={line}>{line}</li>)}
          </ul>
        ) : null}
        {shown.kind === "form" ? (
          <form onSubmit={submit} className={styles.stack}>
            {(shown.fields || []).map((field) => (
              <label key={field.name}>
                {field.label}
                {field.type === "select" ? (
                  <select required={field.required !== false} value={values[field.name] || ""} onChange={(event) => update(field.name, event.target.value)}>
                    <option value="">{t("common.choose")}</option>
                    {field.options.map((option) => (
                      <option key={optionValue(option)} value={optionValue(option)}>{optionLabel(option)}</option>
                    ))}
                  </select>
                ) : field.type === "textarea" ? (
                  <textarea required={field.required !== false} rows="3" value={values[field.name] || ""} onChange={(event) => update(field.name, event.target.value)} />
                ) : (
                  <input required={field.required !== false} type={field.type || "text"} value={values[field.name] || ""} onChange={(event) => update(field.name, event.target.value)} />
                )}
              </label>
            ))}
            <div className={styles.row}>
              <button type="button" className="ghost" onClick={actions.close}>{t("common.cancel")}</button>
              <button type="submit">{shown.confirmLabel || t("common.submit")}</button>
            </div>
          </form>
        ) : (
          <div className={styles.row}>
            <button type="button" className="ghost" onClick={actions.close}>{t("common.close")}</button>
            {shown.kind === "confirm" ? (
              <button type="button" onClick={() => actions.finish(shown.success)}>{shown.confirmLabel || t("common.continue")}</button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
