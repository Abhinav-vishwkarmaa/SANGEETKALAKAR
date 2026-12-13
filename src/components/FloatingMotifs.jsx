import styles from "./FloatingMotifs.module.css";

const MOTIFS = [
  {
    id: "note",
    className: styles.a,
    svg: (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M24 10v28.2a10 10 0 1 0 6 9V22l22-6v18.2a10 10 0 1 0 6 9V8z" />
      </svg>
    ),
  },
  {
    id: "guitar",
    className: styles.b,
    svg: (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M44 6l8 8-7 7-3-3-8 8c3 5 2 12-3 17s-12 6-17 3l-9 9-5-5 9-9c-3-5-2-12 3-17s12-6 17-3l8-8-3-3zM28 34a6 6 0 1 0 0 12 6 6 0 0 0 0-12z" />
      </svg>
    ),
  },
  {
    id: "dancer",
    className: styles.c,
    svg: (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="10" r="5" />
        <path d="M32 16c-2 8-10 12-16 14l2 5c6-1 11-4 14-9 2 6 7 11 14 13l3-5c-6-1-11-5-13-11l8-12-5-3zm-4 22c-1 8-4 14-10 20l5 3c5-5 8-12 9-20 2 7 7 13 14 17l4-4c-7-4-11-10-12-16z" />
      </svg>
    ),
  },
  {
    id: "tabla",
    className: styles.d,
    svg: (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <ellipse cx="22" cy="28" rx="12" ry="8" />
        <path d="M10 28v10c0 5 5 9 12 9s12-4 12-9V28" />
        <ellipse cx="44" cy="34" rx="10" ry="7" />
        <path d="M34 34v9c0 4 4 7 10 7s10-3 10-7v-9" />
      </svg>
    ),
  },
  {
    id: "veena",
    className: styles.e,
    svg: (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M8 40c0-8 8-12 16-8 3 1 6 1 8-1l18-20 5 5-18 20c-3 3-4 8-2 12 4 8-1 16-10 16-9 0-14-12-17-24z" />
        <circle cx="18" cy="42" r="4" fill="none" stroke="currentColor" strokeWidth="3" />
      </svg>
    ),
  },
  {
    id: "notes",
    className: styles.f,
    svg: (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M14 18c8-4 18-2 26 2v26a9 9 0 1 1-6-8.5V26c-6-3-13-4-20-1zm28 8c4 1 8 4 12 4v18a8 8 0 1 1-5-7.4V30z" />
      </svg>
    ),
  },
  {
    id: "flute",
    className: styles.g,
    svg: (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M6 40l38-28 8 10-38 28zm12-6l2 3m6-7l2 3m6-7l2 3m6-7l2 3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M6 40c2 6 8 10 14 8l4-3-10-12z" />
      </svg>
    ),
  },
  {
    id: "ghungroo",
    className: styles.h,
    svg: (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M18 14c8-6 20-6 28 0l-4 6c-6-4-14-4-20 0zm4 8c6-3 14-3 20 0v6c-6-2-14-2-20 0zm2 10c5-2 13-2 18 0 1 8-4 18-9 18s-10-10-9-18z" />
      </svg>
    ),
  },
];

export default function FloatingMotifs() {
  return (
    <div className={styles.layer} aria-hidden="true">
      {MOTIFS.map((motif) => (
        <span key={motif.id} className={`${styles.motif} ${motif.className}`}>
          {motif.svg}
        </span>
      ))}
    </div>
  );
}
