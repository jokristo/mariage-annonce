import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { supabaseServer } from "@/lib/supabase/server";
import type { EventItem, Faq, GuestbookEntry, Hotel, PaymentMethod, Photo, SectionKey, Wedding } from "@/lib/types";
import { CONCEPT_TITLES, fmtDate, fmtTime } from "@/lib/format";
import Hero from "@/components/site/Hero";
import RsvpForm from "@/components/site/RsvpForm";
import Guestbook from "@/components/site/Guestbook";
import Music from "@/components/site/Music";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  const sb = await supabaseServer();
  const { data: w } = await sb.from("weddings").select("*").eq("slug", slug).maybeSingle();
  if (!w) return null;
  const id = (w as Wedding).id;
  const [events, hotels, faqs, pays, photos, book] = await Promise.all([
    sb.from("events").select("*").eq("wedding_id", id).order("position"),
    sb.from("hotels").select("*").eq("wedding_id", id).order("position"),
    sb.from("faqs").select("*").eq("wedding_id", id).order("position"),
    sb.from("payment_methods").select("*").eq("wedding_id", id).order("position"),
    sb.from("photos").select("*").eq("wedding_id", id).order("position"),
    sb.from("guestbook").select("*").eq("wedding_id", id).eq("approved", true).order("created_at", { ascending: false }).limit(30),
  ]);
  return {
    w: w as Wedding,
    events: (events.data || []) as EventItem[],
    hotels: (hotels.data || []) as Hotel[],
    faqs: (faqs.data || []) as Faq[],
    pays: (pays.data || []) as PaymentMethod[],
    photos: (photos.data || []) as Photo[],
    book: (book.data || []) as GuestbookEntry[],
  };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await load(slug);
  if (!d) return { title: "Mariage" };
  const { w } = d;
  const title = `Mariage de ${w.partner1} & ${w.partner2}`;
  const description = [w.wedding_date ? fmtDate(w.wedding_date, w.timezone) : null, w.tagline].filter(Boolean).join(" — ");
  const image = w.og_image_url || w.cover_url;
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { title, description, type: "website", images: image ? [image] : undefined },
  };
}

export default async function WeddingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await load(slug);
  if (!d) notFound();
  const { w, events, hotels, faqs, pays, photos, book } = d;
  const t = CONCEPT_TITLES[w.concept] || CONCEPT_TITLES.wax;

  const hasDress = events.some((e) => e.dresscode_text || (e.dresscode_colors || []).length);
  const available: Record<SectionKey, boolean> = {
    story: !!(w.story || (w.story_items || []).length || (w.wedding_party || []).length),
    events: events.length > 0,
    dresscode: hasDress,
    rsvp: true,
    hotels: hotels.length > 0 || !!w.practical_info,
    gifts: !!(w.gift_list_url || pays.length || w.gift_intro),
    gallery: photos.length > 0,
    faq: faqs.length > 0,
    guestbook: true,
  };
  const order = (w.sections || []).filter((s) => s.on && available[s.key]).map((s) => s.key);
  const rsvpOn = order.includes("rsvp");
  const closed = !!(w.rsvp_deadline && new Date() > new Date(w.rsvp_deadline + "T23:59:59"));

  const style = {
    "--primary": w.theme?.primary, "--accent": w.theme?.accent, "--bg": w.theme?.background, "--text": w.theme?.text,
  } as React.CSSProperties;

  const render: Record<SectionKey, () => React.ReactNode> = {
    story: () => (
      <div className="wrap">
        <p className="eyebrow">{w.concept === "cinema" ? "Synopsis" : "Il était une fois"}</p>
        <h2 className="h2">{t.story}</h2>
        {w.story && <p className="lead">{w.story}</p>}
        {(w.story_items || []).length > 0 && (
          <div className="grid" style={{ marginTop: 36 }}>
            {w.story_items.map((s, i) => (
              <div className="card" key={i}>
                <p className="eyebrow" style={{ marginBottom: 6 }}>{s.date}</p>
                <h3>{s.title}</h3>
                <p className="muted" style={{ margin: 0, whiteSpace: "pre-line" }}>{s.text}</p>
              </div>
            ))}
          </div>
        )}
        {(w.wedding_party || []).length > 0 && (
          <>
            <p className="eyebrow" style={{ marginTop: 50 }}>{w.concept === "cinema" ? "Le casting" : "Le cortège"}</p>
            <div className="grid party">
              {w.wedding_party.map((p, i) => (
                <div className="card" key={i} style={{ padding: 18 }}>
                  <h3 style={{ fontSize: 20 }}>{p.name}</h3>
                  <span className="muted small">{p.role}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    ),
    events: () => (
      <div className="wrap">
        <p className="eyebrow">{w.wedding_date ? fmtDate(w.wedding_date, w.timezone) : "Le jour J"}</p>
        <h2 className="h2">{t.events}</h2>
        <div className="timeline">
          {events.map((e) => (
            <div className="event" key={e.id}>
              <div className="event-time">
                {fmtTime(e.starts_at, w.timezone) || "—"}
                {e.starts_at && w.wedding_date && fmtDate(e.starts_at, w.timezone, { day: "numeric", month: "short" }) !== fmtDate(w.wedding_date, w.timezone, { day: "numeric", month: "short" }) && (
                  <small>{fmtDate(e.starts_at, w.timezone, { weekday: "short", day: "numeric", month: "short" })}</small>
                )}
              </div>
              <div>
                <h3>{e.name}</h3>
                {e.venue && <div><strong>{e.venue}</strong></div>}
                {e.address && <div className="muted">{e.address}</div>}
                {e.description && <p className="muted" style={{ marginBottom: 0, whiteSpace: "pre-line" }}>{e.description}</p>}
              </div>
              {(e.maps_url || e.address) && (
                <a className="btn ghost small" target="_blank" rel="noreferrer"
                  href={e.maps_url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.address || "")}`}>
                  Itinéraire
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    ),
    dresscode: () => (
      <div className="wrap">
        <p className="eyebrow">Pour être en harmonie</p>
        <h2 className="h2">{t.dresscode}</h2>
        <div className="grid">
          {events.filter((e) => e.dresscode_text || (e.dresscode_colors || []).length).map((e) => (
            <div className="card" key={e.id}>
              <h3>{e.name}</h3>
              {e.dresscode_text && <p className="muted" style={{ margin: 0 }}>{e.dresscode_text}</p>}
              <div className="swatches">
                {(e.dresscode_colors || []).map((c, i) => (
                  <div className="swatch" key={i}><i style={{ background: c.hex }} /><span>{c.name}</span></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    rsvp: () => (
      <div className="wrap">
        <div className={w.concept === "cinema" ? "ticket" : "card"} style={w.concept === "cinema" ? undefined : { padding: 36 }}>
          <div>
            <p className="eyebrow">{w.rsvp_deadline ? `Réponse avant le ${fmtDate(w.rsvp_deadline + "T12:00:00", w.timezone, { day: "numeric", month: "long", year: "numeric" })}` : "RSVP"}</p>
            <h2 className="h2" style={{ marginBottom: 16 }}>{t.rsvp}</h2>
            {w.rsvp_note && <p className="muted" style={{ marginTop: 0, whiteSpace: "pre-line" }}>{w.rsvp_note}</p>}
            <RsvpForm slug={w.slug} events={events.map((e) => ({ id: e.id, name: e.name }))} menuOptions={w.menu_options || []} closed={closed} />
          </div>
          {w.concept === "cinema" && (
            <div className="stub">
              <span className="small muted">Séance</span>
              <b>{fmtTime(events[0]?.starts_at || w.wedding_date, w.timezone) || "—"}</b>
              <span className="small muted" style={{ marginTop: 8 }}>{w.wedding_date ? fmtDate(w.wedding_date, w.timezone, { day: "2-digit", month: "2-digit", year: "numeric" }) : ""}</span>
              <span className="small" style={{ marginTop: 14, letterSpacing: ".2em" }}>ADMIT ONE</span>
            </div>
          )}
        </div>
      </div>
    ),
    hotels: () => (
      <div className="wrap">
        <p className="eyebrow">Infos pratiques</p>
        <h2 className="h2">{t.hotels}</h2>
        {w.practical_info && <p className="lead" style={{ marginBottom: 30 }}>{w.practical_info}</p>}
        <div className="grid">
          {hotels.map((h) => (
            <div className="card" key={h.id}>
              <h3>{h.name}</h3>
              {h.address && <div className="muted">{h.address}</div>}
              {h.distance_text && <p style={{ margin: "8px 0 16px" }}>{h.distance_text}</p>}
              {h.booking_url && <a className="btn small" href={h.booking_url} target="_blank" rel="noreferrer">Réserver</a>}
            </div>
          ))}
        </div>
        {(w.contact_phone || w.contact_whatsapp) && (
          <p className="muted" style={{ marginTop: 30 }}>
            Une question ? Contactez {w.contact_name || "les organisateurs"} :{" "}
            {w.contact_phone && <a href={`tel:${w.contact_phone.replace(/\s/g, "")}`}>{w.contact_phone}</a>}
            {w.contact_whatsapp && <> · <a href={`https://wa.me/${w.contact_whatsapp.replace(/[^\d]/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a></>}
          </p>
        )}
      </div>
    ),
    gifts: () => (
      <div className="wrap">
        <p className="eyebrow">Avec gratitude</p>
        <h2 className="h2">{t.gifts}</h2>
        {w.gift_intro && <p className="lead">{w.gift_intro}</p>}
        <div className="grid" style={{ marginTop: 30 }}>
          {w.gift_list_url && (
            <div className="card">
              <h3>Liste de cadeaux</h3>
              <p className="muted">Consultez notre liste en ligne.</p>
              <a className="btn small" href={w.gift_list_url} target="_blank" rel="noreferrer">Voir la liste</a>
            </div>
          )}
          {pays.map((p) => (
            <div className="card" key={p.id}>
              <h3>{p.label}</h3>
              {/^https?:\/\//.test(p.value)
                ? <a className="btn small" href={p.value} target="_blank" rel="noreferrer">Contribuer</a>
                : <p style={{ fontSize: 20, margin: "4px 0", fontWeight: 600, letterSpacing: ".04em" }}>{p.value}</p>}
              {p.holder_name && <span className="muted small">Au nom de {p.holder_name}</span>}
            </div>
          ))}
        </div>
      </div>
    ),
    gallery: () => (
      <div className="wrap">
        <p className="eyebrow">Souvenirs</p>
        <h2 className="h2">{t.gallery}</h2>
        <div className="gallery">
          {photos.map((p) => (
            <figure key={p.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={p.caption || ""} loading="lazy" />
              {p.caption && <figcaption>{p.caption}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
    ),
    faq: () => (
      <div className="wrap">
        <p className="eyebrow">Bon à savoir</p>
        <h2 className="h2">{t.faq}</h2>
        <div className="faq">
          {faqs.map((f) => (
            <details key={f.id}><summary>{f.question}</summary><p>{f.answer}</p></details>
          ))}
        </div>
      </div>
    ),
    guestbook: () => (
      <div className="wrap">
        <p className="eyebrow">Vos mots</p>
        <h2 className="h2">{t.guestbook}</h2>
        {book.length > 0 && (
          <div className="grid" style={{ marginBottom: 40 }}>
            {book.map((b) => (
              <div className="card" key={b.id}>
                <p style={{ marginTop: 0, whiteSpace: "pre-line" }}>« {b.message} »</p>
                <span className="muted small">— {b.author}</span>
              </div>
            ))}
          </div>
        )}
        <Guestbook slug={w.slug} />
      </div>
    ),
  };

  return (
    <div className={`site c-${w.concept}`} style={style}>
      {w.status === "draft" && (
        <div style={{ background: "#FFB020", color: "#111", textAlign: "center", padding: 8, fontSize: 13 }}>
          Aperçu — ce site est en brouillon et n&apos;est visible que par les administrateurs.
        </div>
      )}
      <nav className="nav">
        <a className="nav-brand" href="#top">{w.partner1} &amp; {w.partner2}</a>
        <div className="nav-links">
          {order.filter((k) => k !== "rsvp").map((k) => <a key={k} href={`#${k}`}>{t[k]}</a>)}
        </div>
        {rsvpOn && <a className="btn small nav-cta" href="#rsvp">RSVP</a>}
      </nav>
      <div id="top"><Hero w={w} events={events} hasRsvp={rsvpOn} /></div>
      {order.map((k) => (
        <section className="section" id={k} key={k}>{render[k]()}</section>
      ))}
      {w.verse_text && (
        <section className="verse">
          <blockquote>« {w.verse_text} »</blockquote>
          {w.verse_ref && <p className="eyebrow">{w.verse_ref}</p>}
        </section>
      )}
      {w.concept === "wax" && <div className="wax-band" />}
      <footer className="footer">
        {w.partner1} &amp; {w.partner2} · {w.wedding_date ? fmtDate(w.wedding_date, w.timezone, { year: "numeric" }) : ""}
      </footer>
      {w.music_url && <Music src={w.music_url} />}
    </div>
  );
}
