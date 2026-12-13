import { useState } from "react";
import ui from "../styles/ui.module.css";

export default function Photo({ src, alt, className }) {
  const [failed, setFailed] = useState(!src);
  if (failed) {
    return <div className={`photo-fallback ${ui.photoFallback} ${className || ""}`} aria-hidden="true">{(alt || "Art").slice(0, 1)}</div>;
  }
  return (
    <img
      className={className}
      src={src}
      alt={alt || ""}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
