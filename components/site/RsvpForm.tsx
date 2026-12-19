"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

type Ev = { id: string; name: string };
type Invitation = {
  name: string; max_seats: number; code: string;
  rsvp: null | { attending: boolean; seats: number; event_ids: string[]; attendee_names: string | null; menu_choice: string | null; dietary: string | null; message: string | null };
};

export default function RsvpForm({ slug, events, menuOptions, closed }: { slug: string; events: Ev[]; menuOptions: string[]; closed: boolean }) {
  const sb = supabaseBrowser();
  const [code, setCode] = useState("");
  const [inv, setInv] = useState<Invitation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const [attending, setAttending] = useState<boolean | null>(null);
  const [seats, setSeats] = useState(1);
  const [eventIds, setEventIds] = useState<string[]>(events.map((e) => e.id));
  const [names, setNames] = useState("");
  const [menu, setMenu] = useState("");
  const [dietary, setDietary] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);

  async function lookup(c: string) {
    if (!c.trim()) return;
    setLoading(true); setError("");
    const { data, error } = await sb.rpc("get_invitation", { p_slug: slug, p_code: c.trim() });
    setLoading(false);
    if (error || !data) { setError("Code introuvable. Vérifiez le code reçu avec votre invitation."); return; }
    const i = data as Invitation;
    setInv(i);
    if (i.rsvp) {
      setAttending(i.rsvp.attending);
      setSeats(Math.max(1, i.rsvp.seats || 1));
      setEventIds(i.rsvp.event_ids?.length ? i.rsvp.event_ids : events.map((e) => e.id));
      setNames(i.rsvp.attendee_names || "");
      setMenu(i.rsvp.menu_choice || "");
      setDietary(i.rsvp.dietary || "");
      setMessage(i.rsvp.message || "");
    }
  }

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("code");
    if (c) { setCode(c.toUpperCase()); lookup(c); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!inv || attending === null) return;
    setLoading(true); setError("");
    const { error } = await sb.rpc("submit_rsvp", {
      p_slug: slug, p_code: inv.code, p_attending: attending, p_seats: seats,
      p_event_ids: attending ? eventIds : [], p_attendee_names: names, p_menu_choice: menu,
      p_dietary: dietary, p_message: message,
    });
    if (error) { setLoading(false); setError(error.message || "Une erreur est survenue."); return; }
    // Emails best-effort (confirmation à l'invité + alerte aux mariés), ne bloquent
    // jamais la validation de la réponse. Appelé à chaque réponse, email invité optionnel.
    try {
      const res = await fetch("/api/rsvp-confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, code: inv.code, email: email.trim() }),
      });
      const j = await res.json().catch(() => ({}));
      setEmailSent(!!j.sent);
    } catch { /* emails non critiques : on ignore */ }
    setLoading(false);
    setDone(true);
  }

  if (done) {
    return (
      <div className="notice ok">
        <strong>Merci {inv?.name} !</strong>
        <p className="muted" style={{ margin: "6px 0 0" }}>
          {attending ? "Votre présence est bien enregistrée. Nous avons hâte de vous voir !" : "Votre réponse est enregistrée. Vous nous manquerez."}
          {" "}Vous pouvez modifier votre réponse à tout moment avec le même code.
          {emailSent && " Un récapitulatif vient de vous être envoyé par email."}
        </p>
      </div>
    );
  }

  if (!inv) {
    return (
      <form className="form" onSubmit={(e) => { e.preventDefault(); lookup(code); }}>
        <label>
          Votre code d&apos;invitation
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Ex : A1B2C3D4" autoComplete="off" />
        </label>
        {error && <div className="notice err">{error}</div>}
        <div><button className="btn" disabled={loading || !code.trim()}>{loading ? "Recherche…" : "Continuer"}</button></div>
      </form>
    );
  }

  if (closed && !inv.rsvp) {
    return <div className="notice">La date limite de réponse est dépassée. Contactez directement les mariés.</div>;
  }

  return (
    <form className="form" onSubmit={submit}>
      <p style={{ margin: 0 }}>
        Bonjour <strong>{inv.name}</strong>, cette invitation est valable pour <strong>{inv.max_seats} personne{inv.max_seats > 1 ? "s" : ""}</strong>.
        {inv.rsvp && <span className="muted"> Vous avez déjà répondu, vous pouvez modifier votre réponse.</span>}
      </p>
      <div className="choice">
        <button type="button" className={attending === true ? "on" : ""} onClick={() => setAttending(true)}>Je serai présent(e)</button>
        <button type="button" className={attending === false ? "on" : ""} onClick={() => setAttending(false)}>Je ne pourrai pas venir</button>
      </div>
      {attending && (
        <>
          {inv.max_seats > 1 && (
            <label>
              Nombre de personnes
              <select value={seats} onChange={(e) => setSeats(Number(e.target.value))}>
                {Array.from({ length: inv.max_seats }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          )}
          {seats > 1 && (
            <label>
              Noms des personnes présentes
              <input value={names} onChange={(e) => setNames(e.target.value)} placeholder="Prénom Nom, Prénom Nom" />
            </label>
          )}
          {events.length > 1 && (
            <div className="checks">
              <span className="small muted">Vous serez présent(e) à :</span>
              {events.map((ev) => (
                <label key={ev.id}>
                  <input type="checkbox" checked={eventIds.includes(ev.id)}
                    onChange={(e) => setEventIds((s) => e.target.checked ? [...s, ev.id] : s.filter((x) => x !== ev.id))} />
                  {ev.name}
                </label>
              ))}
            </div>
          )}
          {menuOptions.length > 0 && (
            <label>
              Choix du menu
              <select value={menu} onChange={(e) => setMenu(e.target.value)}>
                <option value="">— Choisir —</option>
                {menuOptions.map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
          )}
          <label>
            Allergies ou régime particulier
            <input value={dietary} onChange={(e) => setDietary(e.target.value)} />
          </label>
        </>
      )}
      {attending !== null && (
        <label>
          Un mot pour les mariés (facultatif)
          <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>
      )}
      {attending !== null && (
        <label>
          Votre email (facultatif)
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="pour recevoir une confirmation" autoComplete="email" />
        </label>
      )}
      {error && <div className="notice err">{error}</div>}
      <div className="row" style={{ display: "flex", gap: 10 }}>
        <button className="btn" disabled={loading || attending === null}>{loading ? "Envoi…" : "Envoyer ma réponse"}</button>
        <button type="button" className="btn ghost" onClick={() => { setInv(null); setAttending(null); }}>Changer de code</button>
      </div>
    </form>
  );
}
