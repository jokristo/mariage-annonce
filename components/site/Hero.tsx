import type { EventItem, Wedding } from "@/lib/types";
import { fmtDate, fmtShort, fmtTime, initials } from "@/lib/format";
import { heroImage, heroVideo } from "@/lib/media";
import Countdown from "./Countdown";

function cityOf(address?: string | null) {
  return address?.split(",").pop()?.replace(/\d{4,6}/g, "").trim() || "";
}

// Fond de hero : vidéo muette en boucle si disponible, sinon image, sinon dégradé.
function HeroBg({ w, className = "bg" }: { w: Wedding; className?: string }) {
  const vid = heroVideo(w.concept, w.video_url, w.cover_url);
  const img = heroImage(w.concept, w.cover_url);
  if (vid) return <video className={className} src={vid} poster={img || undefined} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />;
  if (img) return <div className={className} style={{ backgroundImage: `url(${img})` }} />;
  return <div className={`${className} empty`} />;
}

type Props = { w: Wedding; events: EventItem[]; hasRsvp: boolean };

export default function Hero({ w, events, hasRsvp }: Props) {
  switch (w.concept) {
    case "boarding": return <Boarding w={w} events={events} hasRsvp={hasRsvp} />;
    default: return <Cinema w={w} events={events} hasRsvp={hasRsvp} />;
  }
}

function Actions({ hasRsvp }: { hasRsvp: boolean }) {
  return (
    <div className="actions" style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "inherit" }}>
      {hasRsvp && <a className="btn" href="#rsvp">Confirmer ma présence</a>}
      <a className="btn ghost" href="#events">Voir le programme</a>
    </div>
  );
}

function Cinema({ w, events, hasRsvp }: Props) {
  const year = w.wedding_date ? fmtDate(w.wedding_date, w.timezone, { year: "numeric" }) : "";
  const city = cityOf(events[0]?.address);
  return (
    <>
      <header className="hero-cinema">
        <HeroBg w={w} />
        <div className="inner">
          <span className="label"><b>Avant-première</b> Bientôt au cinéma de la vie</span>
          <h1>{w.partner1} <em>&amp;</em><br />{w.partner2}</h1>
          <div className="meta">
            {year && <span>{year}</span>}
            <span>Romance</span>
            <span>Tous publics</span>
            {w.wedding_date && <span>{fmtDate(w.wedding_date, w.timezone, { day: "numeric", month: "long" })}</span>}
            {city && <span>{city}</span>}
          </div>
          {w.tagline && <p className="tag">{w.tagline}</p>}
          <Actions hasRsvp={hasRsvp} />
          {w.wedding_date && <Countdown date={w.wedding_date} />}
        </div>
      </header>
      <div className="credits">
        Une production de l&apos;amour
        <strong>{w.partner1} · {w.partner2}</strong>
        Avec la participation exceptionnelle de nos familles et amis
      </div>
    </>
  );
}

function Boarding({ w, events, hasRsvp }: Props) {
  const first = events[0];
  const city = cityOf(first?.address) || "Destination";
  return (
    <header className="hero-board">
      <HeroBg w={w} className="board-bg" />
      <div style={{ width: "min(920px, 100%)", position: "relative", zIndex: 2 }}>
        <div className="pass">
          <div className="pass-head"><span>Carte d&apos;embarquement</span><span>Vol {initials(w.partner1, w.partner2)}{w.wedding_date ? fmtDate(w.wedding_date, w.timezone, { year: "2-digit" }) : ""}</span></div>
          <div className="pass-main">
            <div className="pass-route">
              <div><b>OUI</b><small>Fiançailles</small></div>
              <div className="plane" />
              <div><b>À VIE</b><small>{city}</small></div>
            </div>
            <h1 className="pass-names">{w.partner1} &amp; {w.partner2}</h1>
            <div className="pass-grid">
              <div><small>Date</small><b>{w.wedding_date ? fmtShort(w.wedding_date, w.timezone) : "—"}</b></div>
              <div><small>Embarquement</small><b>{first ? fmtTime(first.starts_at, w.timezone) : "—"}</b></div>
              <div><small>Porte</small><b>♥ 1</b></div>
              <div><small>Classe</small><b>VIP</b></div>
            </div>
          </div>
          <div className="pass-stub">
            <div>
              <small style={{ fontFamily: "Space Mono, monospace", fontSize: 10, letterSpacing: ".14em", color: "#6b7a90", textTransform: "uppercase" }}>Passagers</small>
              <div style={{ fontFamily: "Space Mono, monospace", fontWeight: 700 }}>{w.partner1.toUpperCase()}<br />{w.partner2.toUpperCase()}</div>
            </div>
            <div className="barcode" />
            {hasRsvp && <a className="btn" href="#rsvp" style={{ background: "var(--primary)", borderColor: "var(--primary)", color: "#fff" }}>S&apos;enregistrer</a>}
          </div>
        </div>
        {w.tagline && <p style={{ textAlign: "center", marginTop: 28, fontSize: 18 }}>{w.tagline}</p>}
        {w.wedding_date && <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}><Countdown date={w.wedding_date} /></div>}
      </div>
    </header>
  );
}
