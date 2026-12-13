import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import awards from "../data/awardees.json";
import events from "../data/events.json";
import publications from "../data/publications.json";
import Photo from "../components/Photo.jsx";
import { useActions } from "../actions.jsx";
import { eventKind } from "../eventKind.js";
import { useI18n } from "../i18n.jsx";
import { cx } from "../styles/cx.js";
import styles from "./Home.module.css";

const TICKER = ["music", "dance", "drama", "puppetry", "folk", "kathak", "sattriya", "chhau"];

const SLIDES = [
  {
    id: "dance",
    image: "https://sangeetnatak.gov.in/public/uploads/media/1644848001.1X3A2958.jpg",
    kicker: "slide.dance.kicker",
    title: "slide.dance.title",
    text: "slide.dance.text",
    to: "/sections?field=Dance",
    cta: "slide.dance.cta",
    alt: "slide.dance.alt",
  },
  {
    id: "music",
    image: "https://sangeetnatak.gov.in/public/uploads/media/1644848078.1X3A1996.jpg",
    kicker: "slide.music.kicker",
    title: "slide.music.title",
    text: "slide.music.text",
    to: "/sections?field=Music",
    cta: "slide.music.cta",
    alt: "slide.music.alt",
  },
  {
    id: "kathak",
    image: "https://sangeetnatak.gov.in/public/uploads/media/1644328752.2E4A9545.JPG",
    kicker: "slide.kathak.kicker",
    title: "slide.kathak.title",
    text: "slide.kathak.text",
    to: "/centres#kathak-kendra",
    cta: "slide.kathak.cta",
    alt: "slide.kathak.alt",
  },
  {
    id: "voice",
    image: "https://sangeetnatak.gov.in/public/uploads/media/1644822227.1X3A0900.jpg",
    kicker: "slide.stage.kicker",
    title: "slide.stage.title",
    text: "slide.stage.text",
    to: "/sections?field=Music",
    cta: "slide.stage.cta",
    alt: "slide.stage.alt",
  },
];

export default function Home() {
  const actions = useActions();
  const { t, term, month } = useI18n();
  const featured = awards.filter((item) => item.year === "2025").slice(0, 8);
  const awardeeReel = [...featured, ...featured];
  const recent = events.slice(0, 8);
  const books = publications.slice(0, 3);
  const [spotlight, setSpotlight] = useState(recent[0] || null);
  const reel = [...recent, ...recent];
  const kind = eventKind(spotlight);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => {
      setIndex((value) => (value + 1) % SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused, index]);

  function step(delta) {
    setIndex((value) => (value + delta + SLIDES.length) % SLIDES.length);
  }

  function reserve(event) {
    actions.confirm({
      title: t("reserve.title", { title: event.title }),
      message: t("reserve.message"),
      confirmLabel: t("home.reserve"),
      success: t("reserve.success", { title: event.title }),
    });
  }

  return (
    <div className={styles.home}>
      <section
        className={styles.hero}
        aria-roledescription="carousel"
        aria-label={t("hero.carousel")}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
        }}
      >
        {SLIDES.map((slide, slideIndex) => (
          <div
            key={slide.id}
            className={slideIndex === index ? cx(styles.slide, styles.slideOn) : styles.slide}
            aria-hidden={slideIndex !== index}
          >
            <Photo src={slide.image} alt={t(slide.alt)} />
            {slideIndex === index ? (
              <div className={styles.copy}>
                <p className={styles.kicker}><span className={styles.dot} aria-hidden="true" /> {t(slide.kicker)}</p>
                <h1 className={styles.title}>{t(slide.title)}</h1>
                <p className={styles.lede}>{t(slide.text)}</p>
                <div className={styles.actions}>
                  <Link className={styles.primary} to={slide.to}>{t(slide.cta)}</Link>
                  <Link className={styles.ghost} to="/events">{t("hero.programmes")}</Link>
                </div>
              </div>
            ) : null}
          </div>
        ))}
        <div className={styles.arrows}>
          <button type="button" className={styles.arrow} onClick={() => step(1)} aria-label={t("slide.next")}>→</button>
          <button type="button" className={styles.arrow} onClick={() => step(-1)} aria-label={t("slide.prev")}>←</button>
        </div>
        <div className={styles.dots}>
          {SLIDES.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              className={slideIndex === index ? cx(styles.dotBtn, styles.dotOn) : styles.dotBtn}
              aria-label={t("slide.go", { n: slideIndex + 1 })}
              aria-current={slideIndex === index ? "true" : undefined}
              onClick={() => setIndex(slideIndex)}
            />
          ))}
        </div>
      </section>

      <div className={styles.marquee} aria-hidden="true">
        <div className={styles.track}>
          {[...TICKER, ...TICKER].map((label, itemIndex) => (
            <span key={`${label}-${itemIndex}`}>{t(`ticker.${label}`)}</span>
          ))}
        </div>
      </div>

      <section className={styles.band}>
        <div className={styles.head}>
          <div>
            <p className={styles.eyebrow}>{t("home.season")}</p>
            <h2>{t("home.programmes")}</h2>
          </div>
          <Link to="/events">{t("home.allEvents")}</Link>
        </div>
        <div className={styles.bento}>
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
                <p className={styles.featureDate}>{t("home.spotlight")} · {term(kind.label)}</p>
                <p className={styles.featureWhen}>{month(spotlight.month)} {spotlight.day}</p>
                <h3>{spotlight.title}</h3>
                <p>{spotlight.detail || spotlight.date}</p>
                <button type="button" onClick={() => reserve(spotlight)}>{t("home.reserve")}</button>
              </div>
            </article>
          ) : null}
          <div className={styles.stack}>
            <div className={styles.stackTrack}>
              {reel.map((event, eventIndex) => {
                const itemKind = eventKind(event);
                const active = spotlight?.id === event.id;
                return (
                  <article
                    className={active ? cx(styles.tile, styles.tileOn) : styles.tile}
                    key={`${event.id}-${eventIndex}`}
                    onClick={() => setSpotlight(event)}
                    onKeyDown={(press) => {
                      if (press.key === "Enter" || press.key === " ") {
                        press.preventDefault();
                        setSpotlight(event);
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
                    <div>
                      <p className={styles.tileKind}>{term(itemKind.label)}</p>
                      <h3>{event.title}</h3>
                      <p>{event.date}</p>
                    </div>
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
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className={cx(styles.band, styles.ink)}>
        <div className={styles.head}>
          <div>
            <p className={cx(styles.eyebrow, styles.light)}>2025</p>
            <h2>{t("home.awardees")}</h2>
            <p className={styles.sub}>{t("home.awardees.lede")}</p>
          </div>
          <Link to="/awards">{t("home.directory")}</Link>
        </div>
        <div className={styles.rail}>
          <div className={styles.railTrack}>
            {awardeeReel.map((person, personIndex) => (
              <article className={styles.card} key={`${person.name}-${person.category}-${personIndex}`}>
                <Photo src={person.image} alt={person.name} />
                <h3>{person.name}</h3>
                <p>{term(person.category)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.band}>
        <div className={styles.pulseHead}>
          <p className={styles.eyebrow}>{t("home.pulse.kicker")}</p>
          <h2>{t("home.pulse.title")}</h2>
        </div>
        <div className={styles.pulse}>
          <div>
            <h3>{t("home.pulse.left")}</h3>
            <ul>
              <li>{t("home.pulse.left.1")}</li>
              <li>{t("home.pulse.left.2")}</li>
              <li>{t("home.pulse.left.3")}</li>
            </ul>
          </div>
          <div>
            <h3>{t("home.pulse.right")}</h3>
            <ul>
              <li>{t("home.pulse.right.1")}</li>
              <li>{t("home.pulse.right.2")}</li>
              <li>{t("home.pulse.right.3")}</li>
            </ul>
          </div>
          <p className={styles.pulseFoot}>{t("home.pulse.foot")}</p>
        </div>
      </section>

      <section className={styles.band}>
        <div className={styles.head}>
          <div>
            <p className={styles.eyebrow}>{t("home.shelf")}</p>
            <h2>{t("home.publications")}</h2>
          </div>
          <Link to="/publications">{t("home.allTitles")}</Link>
        </div>
        <div className={styles.shelf}>
          {books.map((book, bookIndex) => (
            <article className={styles.book} key={book.title} style={{ "--i": bookIndex }}>
              <Photo src={book.image} alt={book.title} />
              <h3>{book.title}</h3>
              <p>{book.author}{book.year ? ` · ${book.year}` : ""}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
