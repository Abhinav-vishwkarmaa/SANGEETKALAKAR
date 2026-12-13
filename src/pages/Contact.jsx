import { useState } from "react";
import { useI18n } from "../i18n.jsx";
import { cx } from "../styles/cx.js";
import ui from "../styles/ui.module.css";
import styles from "./Contact.module.css";

const EXPERTISE = [
  ["Singer/Vocalist", "contact.opt.singer"],
  ["Musician/Instrumentalist", "contact.opt.musician"],
  ["Dancer", "contact.opt.dancer"],
  ["Actor/Theatre Artist", "contact.opt.actor"],
  ["Photographer/Videographer", "contact.opt.photo"],
  ["Stand-up Comedian/Anchor", "contact.opt.anchor"],
  ["Other", "contact.opt.other"],
];

const ARTIST_TYPES = [
  ["Individual", "contact.opt.individual"],
  ["Associated with any Organization", "contact.opt.org"],
];

const EMPTY = {
  name: "",
  address: "",
  city: "",
  email: "",
  phone: "",
  expertise: "",
  artist: "",
  organization: "",
  comments: "",
};

const FORM_RESPONSE = "https://docs.google.com/forms/d/e/1FAIpQLSdvIItVNtr9cp3-vAr2jSLuXVggPOj_7i75i80tG1trFE9hbA/formResponse";

const ENTRY = {
  name: "entry.2005620554",
  address: "entry.1065046570",
  city: "entry.2054454056",
  email: "entry.1045781291",
  phone: "entry.1166974658",
  expertise: "entry.262049578",
  artist: "entry.1046143649",
  organization: "entry.1337260603",
  comments: "entry.1041755937",
};

export default function Contact() {
  const { t } = useI18n();
  const [values, setValues] = useState(EMPTY);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  function update(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setSent(false);
    setError("");
  }

  function submit(event) {
    event.preventDefault();
    setSending(true);
    setError("");
    setSent(false);
    const frameName = "google-form-frame";
    let frame = document.getElementById(frameName);
    if (!frame) {
      frame = document.createElement("iframe");
      frame.id = frameName;
      frame.name = frameName;
      frame.title = "Contact form submission";
      frame.hidden = true;
      document.body.appendChild(frame);
    }
    const form = document.createElement("form");
    form.method = "POST";
    form.action = FORM_RESPONSE;
    form.target = frameName;
    form.acceptCharset = "UTF-8";
    Object.entries(ENTRY).forEach(([key, entry]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = entry;
      input.value = values[key];
      form.appendChild(input);
    });
    document.body.appendChild(form);
    form.submit();
    form.remove();
    setSent(true);
    setValues(EMPTY);
    setSending(false);
  }

  return (
    <div className={cx(ui.page, styles.contact)}>
      <div className={ui.intro}>
        <p className={ui.eyebrow}>{t("contact.kicker")}</p>
        <h1>{t("contact.title")}</h1>
        <p className={ui.lede}>{t("contact.lede")}</p>
      </div>
      <div className={styles.layout}>
        <aside className={styles.aside}>
          <p className={cx(ui.eyebrow, ui.light)}>{t("contact.visit")}</p>
          <h2>{t("contact.place")}</h2>
          <p>{t("contact.road")}</p>
          <p>{t("contact.city")}</p>
          <p className={styles.note}>{t("contact.note")}</p>
        </aside>
        <form className={cx(ui.panel, ui.stack, styles.form)} onSubmit={submit}>
          <label>
            {t("contact.name")}
            <input name="name" value={values.name} onChange={update} required />
          </label>
          <label>
            {t("contact.address")}
            <textarea name="address" rows="3" value={values.address} onChange={update} required />
          </label>
          <label>
            {t("contact.cityField")}
            <input name="city" value={values.city} onChange={update} required />
          </label>
          <label>
            {t("contact.email")}
            <input name="email" type="email" value={values.email} onChange={update} required />
          </label>
          <label>
            {t("contact.phone")}
            <input name="phone" type="tel" value={values.phone} onChange={update} required />
          </label>
          <label>
            {t("contact.expertise")}
            <select name="expertise" value={values.expertise} onChange={update} required>
              <option value="">{t("common.choose")}</option>
              {EXPERTISE.map(([value, key]) => <option key={value} value={value}>{t(key)}</option>)}
            </select>
          </label>
          <fieldset className={ui.choiceSet}>
            <legend>{t("contact.artist")}</legend>
            {ARTIST_TYPES.map(([value, key]) => (
              <label key={value} className={ui.choice}>
                <input type="radio" name="artist" value={value} checked={values.artist === value} onChange={update} required />
                {t(key)}
              </label>
            ))}
          </fieldset>
          <label>
            {t("contact.org")}
            <input name="organization" value={values.organization} onChange={update} required />
          </label>
          <label>
            {t("contact.comments")}
            <textarea name="comments" rows="3" value={values.comments} onChange={update} />
          </label>
          <button type="submit" disabled={sending}>{sending ? t("contact.sending") : t("contact.send")}</button>
          {sent ? <p className={ui.muted} role="status">{t("contact.sent")}</p> : null}
          {error ? <p className={styles.error} role="alert">{t("contact.error")}</p> : null}
        </form>
      </div>
    </div>
  );
}
