"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { CONCEPTS, SECTION_LABELS, type GuestbookEntry, type PartyMember, type SectionKey, type StoryItem, type Wedding } from "@/lib/types";
import { isoToLocalInput, localInputToIso, TIMEZONES } from "@/lib/dates";
import { uploadFile } from "@/lib/upload";
import ChildList from "./ChildList";
import Guests from "./Guests";
import Photos from "./Photos";

const TABS = [
  ["general", "Général"], ["look", "Apparence"], ["sections", "Sections"], ["events", "Programme & dress code"],
  ["story", "Histoire & verset"], ["guests", "Invités & RSVP"], ["practical", "Hébergement & FAQ"],
  ["gifts", "Cadeaux"], ["photos", "Photos"], ["guestbook", "Livre d'or"], ["access", "Accès"],
] as const;
type Tab = (typeof TABS)[number][0];

const TAB_LABEL = Object.fromEntries(TABS) as Record<Tab, string>;
const GROUPS: { label: string; items: Tab[] }[] = [
  { label: "Le site", items: ["general", "look", "sections"] },
  { label: "Contenu", items: ["events", "story", "practical", "gifts", "photos"] },
  { label: "Invités", items: ["guests", "guestbook"] },
  { label: "Accès", items: ["access"] },
];

export default function Editor({ initial, isSuper }: { initial: Wedding; isSuper: boolean }) {
  const sb = supabaseBrowser();
  const [w, setW] = useState<Wedding>(initial);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<Tab>("general");
  const [toast, setToast] = useState("");

  const notify = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2600); };
  const set = <K extends keyof Wedding>(k: K, v: Wedding[K]) => { setW((x) => ({ ...x, [k]: v })); setDirty(true); };

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  async function save() {
    setSaving(true);
    const { id, ...rest } = w;
    const patch: Record<string, unknown> = { ...rest };
    delete patch.created_at; delete patch.updated_at; delete patch.created_by;
    if (!isSuper) delete patch.slug;
    const { error } = await sb.from("weddings").update(patch).eq("id", id);
    setSaving(false);
    if (error) return notify(error.code === "23505" ? "Cette adresse de site est déjà prise." : error.message);
    setDirty(false);
    notify("Modifications enregistrées");
  }

  async function upload(field: "cover_url" | "og_image_url" | "music_url" | "video_url", file?: File) {
    if (!file) return;
    notify("Envoi en cours…");
    try {
      const url = await uploadFile(file, w.id);
      set(field, url);
      notify("Fichier envoyé — pensez à enregistrer");
    } catch (e) { notify((e as Error).message); }
  }

  const tz = w.timezone || "Europe/Paris";

  return (
    <div className="admin-main">
      <div className="spread">
        <div>
          <a href="/admin" className="hint">← Tous les mariages</a>
          <h1>{w.partner1} &amp; {w.partner2}</h1>
          <div className="row">
            <span className={`pill ${w.status === "published" ? "green" : "amber"}`}>{w.status === "published" ? "Publié" : "Brouillon"}</span>
            <a className="hint" href={`/${w.slug}`} target="_blank" rel="noreferrer">/{w.slug} ↗</a>
          </div>
        </div>
        <div className="row">
          <a className="a-btn light" href={`/${w.slug}`} target="_blank" rel="noreferrer">Voir le site</a>
          <button className="a-btn" onClick={save} disabled={!dirty || saving}>{saving ? "Enregistrement…" : dirty ? "Enregistrer" : "Tout est enregistré"}</button>
        </div>
      </div>

      <div className="ed">
        <aside className="ed-nav">
          {GROUPS.map((g) => {
            const items = g.items.filter((k) => k !== "access" || isSuper);
            if (!items.length) return null;
            return (
              <div className="ed-group" key={g.label}>
                <div className="ed-group-label">{g.label}</div>
                {items.map((k) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{TAB_LABEL[k]}</button>)}
              </div>
            );
          })}
        </aside>
        <div className="ed-content">

      {tab === "general" && (
        <div className="panel">
          <div className="fields">
            <label className="field">Prénom 1<input value={w.partner1} onChange={(e) => set("partner1", e.target.value)} /></label>
            <label className="field">Prénom 2<input value={w.partner2} onChange={(e) => set("partner2", e.target.value)} /></label>
            <label className="field">Date et heure du mariage (compte à rebours)
              <input type="datetime-local" value={isoToLocalInput(w.wedding_date, tz)} onChange={(e) => set("wedding_date", localInputToIso(e.target.value, tz))} />
            </label>
            <label className="field">Fuseau horaire
              <select value={tz} onChange={(e) => set("timezone", e.target.value)}>
                {TIMEZONES.map((z) => <option key={z}>{z}</option>)}
              </select>
            </label>
            <label className="field">Statut
              <select value={w.status} onChange={(e) => set("status", e.target.value as Wedding["status"])}>
                <option value="draft">Brouillon (invisible au public)</option>
                <option value="published">Publié</option>
              </select>
            </label>
            <label className="field">Adresse du site
              <input value={w.slug} disabled={!isSuper} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} />
            </label>
            <label className="field">Contact (wedding planner, famille…)<input value={w.contact_name || ""} onChange={(e) => set("contact_name", e.target.value)} /></label>
            <label className="field">Téléphone du contact<input value={w.contact_phone || ""} onChange={(e) => set("contact_phone", e.target.value)} /></label>
            <label className="field">WhatsApp du contact<input value={w.contact_whatsapp || ""} placeholder="+33…" onChange={(e) => set("contact_whatsapp", e.target.value)} /></label>
          </div>
        </div>
      )}

      {tab === "look" && (
        <>
          <div className="panel">
            <h2>Concept</h2>
            <div className="concepts">
              {CONCEPTS.map((c) => (
                <button key={c.key} className={w.concept === c.key ? "on" : ""} onClick={() => { set("concept", c.key); set("theme", c.theme); }}>
                  <strong>{c.label}</strong>
                  <i>{Object.values(c.theme).map((h, i) => <span key={i} style={{ background: h }} />)}</i>
                </button>
              ))}
            </div>
            <p className="hint">Choisir un concept applique sa palette par défaut, que vous pouvez ensuite ajuster ci-dessous.</p>
          </div>
          <div className="panel">
            <h2>Couleurs</h2>
            <div className="fields">
              {([["primary", "Principale"], ["accent", "Accent"], ["background", "Fond"], ["text", "Texte"]] as const).map(([k, label]) => (
                <label className="field" key={k}>{label}
                  <div className="row"><input type="color" value={w.theme[k]} style={{ width: 60 }} onChange={(e) => set("theme", { ...w.theme, [k]: e.target.value })} /><code>{w.theme[k]}</code></div>
                </label>
              ))}
            </div>
          </div>
          <div className="panel">
            <h2>Accroche, images et musique</h2>
            <div className="fields">
              <label className="field full">Phrase d&apos;accroche<input value={w.tagline || ""} onChange={(e) => set("tagline", e.target.value)} /></label>
              <div className="field">Photo de couverture
                {w.cover_url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={w.cover_url} alt="" style={{ maxHeight: 140, objectFit: "cover", borderRadius: 8 }} />}
                <input type="file" accept="image/*" onChange={(e) => upload("cover_url", e.target.files?.[0])} />
                <input value={w.cover_url || ""} placeholder="ou coller une URL" onChange={(e) => set("cover_url", e.target.value || null)} />
              </div>
              <div className="field">Image d&apos;aperçu WhatsApp (1200×630 idéal)
                {w.og_image_url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={w.og_image_url} alt="" style={{ maxHeight: 140, objectFit: "cover", borderRadius: 8 }} />}
                <input type="file" accept="image/*" onChange={(e) => upload("og_image_url", e.target.files?.[0])} />
                <span className="hint">Si vide, la photo de couverture est utilisée.</span>
              </div>
              <div className="field">Vidéo de fond du hero (MP4, facultatif)
                <input type="file" accept="video/mp4" onChange={(e) => upload("video_url", e.target.files?.[0])} />
                <input value={w.video_url || ""} placeholder="ou URL d'une vidéo .mp4" onChange={(e) => set("video_url", e.target.value || null)} />
                <span className="hint">Si vide, une vidéo d&apos;ambiance du concept est utilisée. Votre photo de couverture, si présente, a la priorité.</span>
              </div>
              <div className="field">Musique de fond (MP3, facultatif)
                <input type="file" accept="audio/*" onChange={(e) => upload("music_url", e.target.files?.[0])} />
                <input value={w.music_url || ""} placeholder="ou URL d'un MP3" onChange={(e) => set("music_url", e.target.value || null)} />
              </div>
            </div>
          </div>
        </>
      )}

      {tab === "sections" && (
        <div className="panel">
          <h2>Sections affichées et ordre</h2>
          <p className="hint" style={{ marginTop: -6 }}>Une section activée mais vide (ex : aucun hôtel) ne s&apos;affiche pas.</p>
          {w.sections.map((s, i) => (
            <div className="item spread" key={s.key} style={{ padding: 12 }}>
              <label className="row" style={{ cursor: "pointer" }}>
                <input type="checkbox" checked={s.on} onChange={(e) => set("sections", w.sections.map((x) => (x.key === s.key ? { ...x, on: e.target.checked } : x)))} />
                {SECTION_LABELS[s.key as SectionKey]}
              </label>
              <div className="row">
                <button className="a-btn light sm" disabled={i === 0} onClick={() => { const a = [...w.sections]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; set("sections", a); }}>↑</button>
                <button className="a-btn light sm" disabled={i === w.sections.length - 1} onClick={() => { const a = [...w.sections]; [a[i + 1], a[i]] = [a[i], a[i + 1]]; set("sections", a); }}>↓</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "events" && (
        <div className="panel">
          <h2>Événements</h2>
          <p className="hint" style={{ marginTop: -6 }}>Dot, mairie, église, vin d&apos;honneur, soirée… ajoutez autant d&apos;étapes que nécessaire. Le dress code de chaque étape s&apos;affiche dans la section Dress code.</p>
          <ChildList table="events" weddingId={w.id} tz={tz} notify={notify} titleKey="name" addLabel="Ajouter un événement"
            fields={[
              { key: "name", label: "Nom de l'événement", required: true },
              { key: "starts_at", label: "Date et heure", type: "datetime" },
              { key: "venue", label: "Lieu (nom)" },
              { key: "address", label: "Adresse" },
              { key: "maps_url", label: "Lien Google Maps (facultatif)", type: "url" },
              { key: "description", label: "Détails", type: "textarea" },
              { key: "dresscode_text", label: "Dress code : texte", full: true },
              { key: "dresscode_colors", label: "Dress code : couleurs", type: "colors" },
            ]} />
        </div>
      )}

      {tab === "story" && (
        <>
          <div className="panel">
            <h2>Notre histoire</h2>
            <label className="field full"><textarea style={{ minHeight: 180 }} value={w.story || ""} onChange={(e) => set("story", e.target.value)} /></label>
          </div>
          <div className="panel">
            <h2>Étapes clés (facultatif)</h2>
            {(w.story_items || []).map((s, i) => (
              <div className="item" key={i}>
                <div className="fields">
                  <label className="field">Date<input value={s.date} placeholder="Mars 2021" onChange={(e) => set("story_items", w.story_items.map((x, j) => (j === i ? { ...x, date: e.target.value } : x)))} /></label>
                  <label className="field">Titre<input value={s.title} placeholder="La rencontre" onChange={(e) => set("story_items", w.story_items.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} /></label>
                  <label className="field full">Texte<textarea value={s.text} onChange={(e) => set("story_items", w.story_items.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} /></label>
                </div>
                <button className="a-btn danger sm" style={{ marginTop: 8 }} onClick={() => set("story_items", w.story_items.filter((_, j) => j !== i))}>Supprimer</button>
              </div>
            ))}
            <button className="a-btn light" onClick={() => set("story_items", [...(w.story_items || []), { date: "", title: "", text: "" } as StoryItem])}>+ Étape</button>
          </div>
          <div className="panel">
            <h2>Cortège (facultatif)</h2>
            {(w.wedding_party || []).map((p, i) => (
              <div className="row" key={i} style={{ marginBottom: 8 }}>
                <input value={p.name} placeholder="Nom" style={{ flex: 1, padding: 8, border: "1px solid #d8d4cb", borderRadius: 8 }} onChange={(e) => set("wedding_party", w.wedding_party.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                <input value={p.role} placeholder="Rôle (témoin, demoiselle d'honneur…)" style={{ flex: 1, padding: 8, border: "1px solid #d8d4cb", borderRadius: 8 }} onChange={(e) => set("wedding_party", w.wedding_party.map((x, j) => (j === i ? { ...x, role: e.target.value } : x)))} />
                <button className="a-btn danger sm" onClick={() => set("wedding_party", w.wedding_party.filter((_, j) => j !== i))}>×</button>
              </div>
            ))}
            <button className="a-btn light" onClick={() => set("wedding_party", [...(w.wedding_party || []), { name: "", role: "" } as PartyMember])}>+ Personne</button>
          </div>
          <div className="panel">
            <h2>Verset ou citation</h2>
            <div className="fields">
              <label className="field full">Texte<textarea value={w.verse_text || ""} onChange={(e) => set("verse_text", e.target.value)} /></label>
              <label className="field">Référence<input value={w.verse_ref || ""} placeholder="1 Corinthiens 13:7" onChange={(e) => set("verse_ref", e.target.value)} /></label>
            </div>
          </div>
        </>
      )}

      {tab === "guests" && (
        <>
          <div className="panel">
            <h2>Paramètres du RSVP</h2>
            <div className="fields">
              <label className="field">Date limite de réponse<input type="date" value={w.rsvp_deadline || ""} onChange={(e) => set("rsvp_deadline", e.target.value || null)} /></label>
              <label className="field">Recevoir les réponses par email
                <input type="text" value={w.notify_email || ""} placeholder="vous@exemple.com, planner@exemple.com" onChange={(e) => set("notify_email", e.target.value || null)} />
                <span className="hint">Un email vous est envoyé à chaque réponse. Plusieurs adresses possibles, séparées par des virgules. Laissez vide pour désactiver.</span>
              </label>
              <label className="field">Choix de menu (un par ligne, vide = pas de choix)
                <textarea value={(w.menu_options || []).join("\n")} onChange={(e) => set("menu_options", e.target.value.split("\n").map((x) => x.trim()).filter(Boolean))} />
              </label>
              <label className="field full">Message au-dessus du formulaire<textarea value={w.rsvp_note || ""} onChange={(e) => set("rsvp_note", e.target.value)} /></label>
            </div>
            {dirty && <p className="hint">N&apos;oubliez pas d&apos;enregistrer en haut de page.</p>}
          </div>
          <Guests w={w} notify={notify} />
        </>
      )}

      {tab === "practical" && (
        <>
          <div className="panel">
            <h2>Infos pratiques (transport, parking, location de voiture…)</h2>
            <label className="field full"><textarea value={w.practical_info || ""} onChange={(e) => set("practical_info", e.target.value)} /></label>
          </div>
          <div className="panel">
            <h2>Hôtels</h2>
            <ChildList table="hotels" weddingId={w.id} tz={tz} notify={notify} titleKey="name" addLabel="Ajouter un hôtel"
              fields={[
                { key: "name", label: "Nom", required: true },
                { key: "address", label: "Adresse" },
                { key: "distance_text", label: "Distance (ex : 10 min en voiture)" },
                { key: "booking_url", label: "Lien de réservation", type: "url" },
              ]} />
          </div>
          <div className="panel">
            <h2>Questions fréquentes</h2>
            <ChildList table="faqs" weddingId={w.id} tz={tz} notify={notify} titleKey="question" addLabel="Ajouter une question"
              fields={[
                { key: "question", label: "Question", required: true, full: true },
                { key: "answer", label: "Réponse", type: "textarea" },
              ]} />
          </div>
        </>
      )}

      {tab === "gifts" && (
        <>
          <div className="panel">
            <h2>Liste de cadeaux</h2>
            <div className="fields">
              <label className="field full">Texte d&apos;introduction<textarea value={w.gift_intro || ""} onChange={(e) => set("gift_intro", e.target.value)} /></label>
              <label className="field full">Lien vers la liste (facultatif)<input type="url" value={w.gift_list_url || ""} onChange={(e) => set("gift_list_url", e.target.value || null)} /></label>
            </div>
          </div>
          <div className="panel">
            <h2>Moyens de contribution</h2>
            <p className="hint" style={{ marginTop: -6 }}>Virement bancaire (IBAN), cagnotte en ligne (Leetchi, Lydia…), PayPal… Indiquez un IBAN, un lien ou un numéro.</p>
            <ChildList table="payment_methods" weddingId={w.id} tz={tz} notify={notify} titleKey="label" addLabel="Ajouter un moyen"
              fields={[
                { key: "label", label: "Nom (ex : Virement bancaire, Cagnotte en ligne)", required: true },
                { key: "value", label: "IBAN, lien ou numéro", required: true },
                { key: "holder_name", label: "Au nom de / Titulaire du compte" },
              ]} />
          </div>
        </>
      )}

      {tab === "photos" && <Photos weddingId={w.id} notify={notify} />}
      {tab === "guestbook" && <GuestbookAdmin weddingId={w.id} />}
      {tab === "access" && isSuper && <Access weddingId={w.id} notify={notify} />}
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function GuestbookAdmin({ weddingId }: { weddingId: string }) {
  const sb = supabaseBrowser();
  const [rows, setRows] = useState<GuestbookEntry[]>([]);
  const load = async () => {
    const { data } = await sb.from("guestbook").select("*").eq("wedding_id", weddingId).order("created_at", { ascending: false });
    setRows((data || []) as GuestbookEntry[]);
  };
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [weddingId]);
  return (
    <div className="panel">
      <h2>Livre d&apos;or</h2>
      <p className="hint" style={{ marginTop: -6 }}>Les messages n&apos;apparaissent sur le site qu&apos;après validation.</p>
      {rows.length === 0 && <p className="hint">Aucun message.</p>}
      {rows.map((r) => (
        <div className="item spread" key={r.id}>
          <div style={{ flex: 1 }}>
            <strong>{r.author}</strong> <span className="hint">{new Date(r.created_at).toLocaleString("fr-FR")}</span>
            <p style={{ margin: "6px 0 0", whiteSpace: "pre-line" }}>{r.message}</p>
          </div>
          <div className="row">
            {r.approved
              ? <button className="a-btn light sm" onClick={async () => { await sb.from("guestbook").update({ approved: false }).eq("id", r.id); load(); }}>Masquer</button>
              : <button className="a-btn sm" onClick={async () => { await sb.from("guestbook").update({ approved: true }).eq("id", r.id); load(); }}>Valider</button>}
            <button className="a-btn danger sm" onClick={async () => { if (confirm("Supprimer ce message ?")) { await sb.from("guestbook").delete().eq("id", r.id); load(); } }}>×</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function Access({ weddingId, notify }: { weddingId: string; notify: (m: string) => void }) {
  const sb = supabaseBrowser();
  const [members, setMembers] = useState<{ user_id: string; email: string; role: string }[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("couple");
  const load = async () => {
    const { data } = await sb.rpc("list_members", { p_wedding: weddingId });
    setMembers(data || []);
  };
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [weddingId]);
  return (
    <>
      <div className="panel">
        <h2>Qui peut modifier ce mariage</h2>
        <p className="hint" style={{ marginTop: -6 }}>La personne crée d&apos;abord son compte sur /admin/login, puis vous l&apos;ajoutez ici avec son email.</p>
        <table className="table">
          <tbody>
            {members.map((m) => (
              <tr key={m.user_id}>
                <td>{m.email}</td>
                <td><span className="pill">{m.role === "couple" ? "Mariés" : "Organisateur"}</span></td>
                <td style={{ textAlign: "right" }}>
                  <button className="a-btn danger sm" onClick={async () => {
                    if (!confirm(`Retirer l'accès de ${m.email} ?`)) return;
                    const { error } = await sb.from("wedding_members").delete().eq("wedding_id", weddingId).eq("user_id", m.user_id);
                    if (error) notify(error.message); else load();
                  }}>Retirer</button>
                </td>
              </tr>
            ))}
            {members.length === 0 && <tr><td className="hint">Personne pour l&apos;instant.</td></tr>}
          </tbody>
        </table>
        <form className="row" style={{ marginTop: 14 }} onSubmit={async (e) => {
          e.preventDefault();
          const { error } = await sb.rpc("add_member_by_email", { p_wedding: weddingId, p_email: email, p_role: role });
          if (error) return notify(error.message);
          setEmail(""); notify("Accès ajouté"); load();
        }}>
          <input type="email" required placeholder="email@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} style={{ flex: 1, padding: 9, border: "1px solid #d8d4cb", borderRadius: 10 }} />
          <select value={role} onChange={(e) => setRole(e.target.value)} style={{ padding: 9, border: "1px solid #d8d4cb", borderRadius: 10 }}>
            <option value="couple">Mariés</option>
            <option value="planner">Organisateur</option>
          </select>
          <button className="a-btn">Ajouter</button>
        </form>
      </div>
      <div className="panel">
        <h2>Zone sensible</h2>
        <button className="a-btn danger" onClick={async () => {
          if (prompt("Pour supprimer définitivement ce mariage, ses invités et réponses, tapez SUPPRIMER") !== "SUPPRIMER") return;
          const { error } = await sb.from("weddings").delete().eq("id", weddingId);
          if (error) notify(error.message); else window.location.href = "/admin";
        }}>Supprimer ce mariage</button>
      </div>
    </>
  );
}
