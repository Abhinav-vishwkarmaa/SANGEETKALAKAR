const KINDS = [
  {
    id: "dance",
    label: "Dance",
    match: /dance|nritya|kathak|odissi|bharat|sattriya|chhau|chau|manipur|ballet/i,
    image: "https://sangeetnatak.gov.in/public/uploads/events/1638612524_Dance.jpg",
    glyph: "नृ",
  },
  {
    id: "music",
    label: "Music",
    match: /music|sangeet|swar|sur|raga|gayan|instrument|symphony|bongeet|mausiqui/i,
    image: "https://sangeetnatak.gov.in/public/uploads/events/1638610505_Music.jpg",
    glyph: "स",
  },
  {
    id: "drama",
    label: "Drama",
    match: /drama|natya|theatre|theater|rang|play|bhaona|surabhi|praatigya|pratigya/i,
    image: "https://sangeetnatak.gov.in/public/uploads/events/1638613334_Drama.jpg",
    glyph: "ना",
  },
  {
    id: "puppetry",
    label: "Puppetry",
    match: /puppet|putul|kathputli|ptul/i,
    image: "https://sangeetnatak.gov.in/public/uploads/events/1769010271_1638613364_Puppet1.jpg",
    glyph: "क",
  },
  {
    id: "folk",
    label: "Folk",
    match: /folk|tribal|adivasi|lok|deshaj|jajabar|dharohar|utsav|festival|mela/i,
    image: "https://sangeetnatak.gov.in/public/uploads/events/1769010578_1638613735_F&T.jpg",
    glyph: "लो",
  },
  {
    id: "books",
    label: "Books",
    match: /book|launch|release|journal|library|fair|seminar|lecture|workshop/i,
    image: "https://sangeetnatak.gov.in/public/uploads/events/1638614035_Museum.jpg",
    glyph: "पु",
  },
];

const FALLBACK = {
  id: "stage",
  label: "Programme",
  image: "https://sangeetnatak.gov.in/public/uploads/events/1792502802_WEBSITE%201.jpg",
  glyph: "क",
};

export function eventKind(event) {
  const text = `${event?.title || ""} ${event?.detail || ""}`;
  return KINDS.find((kind) => kind.match.test(text)) || FALLBACK;
}
