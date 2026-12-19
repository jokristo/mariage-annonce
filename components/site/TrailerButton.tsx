"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

// Bouton « Bande-annonce » du concept cinéma : ouvre une vidéo plein écran (muette, en boucle).
// Source = la vidéo du mariage si fournie, sinon un clip cinéma par défaut (voir CINEMA_TRAILER).
export default function TrailerButton({ src, title }: { src: string; title?: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <button type="button" className="cine-play" onClick={() => setOpen(true)} aria-label="Lire la bande-annonce">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
        Bande-annonce
      </button>
      {open && typeof document !== "undefined" && createPortal(
        <div className="cine-modal" onClick={() => setOpen(false)} role="dialog" aria-modal="true" aria-label="Bande-annonce">
          <video src={src} autoPlay loop playsInline muted />
          <div className="veil" />
          {title && <div className="cap">{title}</div>}
          <button type="button" className="close" onClick={(e) => { e.stopPropagation(); setOpen(false); }}>Fermer ✕</button>
        </div>,
        document.body,
      )}
    </>
  );
}
