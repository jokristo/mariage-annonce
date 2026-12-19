"use client";
import { useEffect, useState } from "react";

// Ouverture « générique de streaming » du concept cinéma : le monogramme du couple
// se dessine puis révèle le site. Ident maison (aucun logo/nom/marque tiers).
// Rejoué à chaque visite, sans son, avec « Passer », et désactivé si l'utilisateur
// a réduit les animations (prefers-reduced-motion).
export default function CinemaIntro({ a, b }: { a: string; b: string }) {
  const ia = (a || "").trim().charAt(0).toUpperCase();
  const ib = (b || "").trim().charAt(0).toUpperCase();
  const [phase, setPhase] = useState<"play" | "out" | "gone">("play");

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setPhase("gone");
      return;
    }
    const t1 = setTimeout(() => setPhase("out"), 2600);
    const t2 = setTimeout(() => setPhase("gone"), 3350);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (phase === "gone") return null;

  return (
    <div className={`cine-intro${phase === "out" ? " done" : ""}`} onClick={() => setPhase("gone")} aria-hidden="true">
      <div className="cine-ident">
        <div className="cine-mono">
          <span className="ini i1">{ia}</span>
          <span className="amp">&amp;</span>
          <span className="ini i2">{ib}</span>
        </div>
        <div className="cine-tag">Un film original</div>
      </div>
      <button type="button" className="cine-skip" onClick={(e) => { e.stopPropagation(); setPhase("gone"); }}>Passer</button>
    </div>
  );
}
