"use client";
import { useEffect, useMemo, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { EventItem, Guest, Rsvp, Wedding } from "@/lib/types";

type Status = "all" | "yes" | "no" | "pending";

function csvCell(v: unknown) {
  const s = v == null ? "" : String(v);
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default function Guests({ w, notify }: { w: Wedding; notify: (m: string) => void }) {
  const sb = supabaseBrowser();
  const [guests, setGuests] = useState<Guest[]>([]);
  const [rsvps, setRsvps] = useState<Record<string, Rsvp>>({});
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filter, setFilter] = useState<Status>("all");
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ name: "", max_seats: 1, phone: "", group_label: "" });
  const [bulk, setBulk] = useState("");
  const [showBulk, setShowBulk] = useState(false);
  const [editing, setEditing] = useState<Guest | null>(null);

  async function load() {
    const [g, e] = await Promise.all([
      sb.from("guests").select("*").eq("wedding_id", w.id).order("created_at"),
      sb.from("events").select("*").eq("wedding_id", w.id).order("position"),
    ]);
    const list = (g.data || []) as Guest[];
    setGuests(list);
    setEvents((e.data || []) as EventItem[]);
    if (list.length) {
      const { data } = await sb.from("rsvps").select("*").in("guest_id", list.map((x) => x.id));
      const map: Record<string, Rsvp> = {};
      (data || []).forEach((r: Rsvp) => (map[r.guest_id] = r));
      setRsvps(map);
    } else setRsvps({});
  }
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [w.id]);

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const link = (g: Guest) => `${origin}/${w.slug}?code=${g.code}#rsvp`;

  const stats = useMemo(() => {
    const vals = Object.values(rsvps);
    return {
      invitations: guests.length,
      seatsInvited: guests.reduce((a, g) => a + g.max_seats, 0),
      yes: vals.filter((r) => r.attending).length,
      seatsYes: vals.filter((r) => r.attending).reduce((a, r) => a + r.seats, 0),
      no: vals.filter((r) => !r.attending).length,
      pending: guests.length - vals.length,
    };
  }, [guests, rsvps]);

  const shown = guests.filter((g) => {
    const r = rsvps[g.id];
    if (filter === "yes" && !(r && r.attending)) return false;
    if (filter === "no" && !(r && !r.attending)) return false;
    if (filter === "pending" && r) return false;
    if (q && !`${g.name} ${g.group_label || ""} ${g.code}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  async function addOne(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await sb.from("guests").insert({
      wedding_id: w.id, name: form.name.trim(), max_seats: form.max_seats,
      phone: form.phone || null, group_label: form.group_label || null,
    });
    if (error) return notify(error.message);
    setForm({ name: "", max_seats: 1, phone: "", group_label: "" });
    load();
  }

  async function addBulk() {
    const lines = bulk.split("\n").map((l) => l.trim()).filter(Boolean);
    const rows = lines.map((l) => {
      const [name, seats, phone, group] = l.split(/[;\t]/).map((x) => x?.trim());
      return { wedding_id: w.id, name, max_seats: Math.min(20, Math.max(1, Number(seats) || 1)), phone: phone || null, group_label: group || null };
    }).filter((r) => r.name);
    if (!rows.length) return;
    const { error } = await sb.from("guests").insert(rows);
    if (error) return notify(error.message);
    notify(`${rows.length} invitation(s) ajoutée(s)`);
    setBulk(""); setShowBulk(false); load();
  }

  async function saveEdit() {
    if (!editing) return;
    const { error } = await sb.from("guests").update({
      name: editing.name, max_seats: editing.max_seats, phone: editing.phone || null,
      group_label: editing.group_label || null, notes: editing.notes || null,
    }).eq("id", editing.id);
    if (error) return notify(error.message);
    setEditing(null); load();
  }

  async function remove(g: Guest) {
    if (!confirm(`Supprimer l'invitation de ${g.name} (et sa réponse) ?`)) return;
    await sb.from("guests").delete().eq("id", g.id);
    load();
  }

  function waLink(g: Guest) {
    const text = `Bonjour ${g.name} ! ${w.partner1} et ${w.partner2} ont le plaisir de vous inviter à leur mariage. Toutes les infos et votre réponse ici : ${link(g)}\nVotre code personnel : ${g.code}`;
    const phone = (g.phone || "").replace(/[^\d]/g, "");
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  }

  function exportCsv() {
    const evName = (id: string) => events.find((e) => e.id === id)?.name || "";
    const head = ["Nom", "Groupe", "Téléphone", "Code", "Places max", "Réponse", "Personnes", "Noms", "Événements", "Menu", "Allergies", "Message", "Date réponse"];
    const lines = guests.map((g) => {
      const r = rsvps[g.id];
      return [g.name, g.group_label, g.phone, g.code, g.max_seats,
        r ? (r.attending ? "Oui" : "Non") : "En attente", r?.seats ?? "", r?.attendee_names, (r?.event_ids || []).map(evName).join(", "),
        r?.menu_choice, r?.dietary, r?.message, r ? new Date(r.responded_at).toLocaleString("fr-FR") : ""].map(csvCell).join(";");
    });
    const blob = new Blob(["﻿" + [head.join(";"), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `rsvp-${w.slug}.csv`;
    a.click();
  }

  async function copyText(text: string, msg: string) {
    try { await navigator.clipboard.writeText(text); notify(msg); }
    catch { notify("Copie impossible sur ce navigateur"); }
  }

  function copyShownLinks() {
    if (!shown.length) return notify("Aucun invité à copier");
    const text = shown.map((g) => `${g.name} — ${link(g)}`).join("\n");
    copyText(text, `${shown.length} lien(s) copié(s)`);
  }

  return (
    <div>
      <div className="stats">
        <div className="stat"><b>{stats.invitations}</b><span>Invitations ({stats.seatsInvited} places)</span></div>
        <div className="stat"><b style={{ color: "#126B3A" }}>{stats.seatsYes}</b><span>Personnes présentes ({stats.yes} rép.)</span></div>
        <div className="stat"><b style={{ color: "#9B1C12" }}>{stats.no}</b><span>Absents</span></div>
        <div className="stat"><b style={{ color: "#8A5A00" }}>{stats.pending}</b><span>Sans réponse</span></div>
      </div>

      <div className="panel">
        <h2>Ajouter une invitation</h2>
        <p className="hint" style={{ marginTop: -8 }}>Une invitation = un foyer ou une personne, avec un nombre de places. Chaque invitation reçoit un code unique.</p>
        <form className="fields" onSubmit={addOne} style={{ alignItems: "end" }}>
          <label className="field">Nom (ex : Famille Mbuyi)<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="field">Places<input type="number" min={1} max={20} value={form.max_seats} onChange={(e) => setForm({ ...form, max_seats: Number(e.target.value) })} /></label>
          <label className="field">Téléphone WhatsApp<input value={form.phone} placeholder="+33…" onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <label className="field">Groupe<input value={form.group_label} placeholder="Famille, Église, Amis…" onChange={(e) => setForm({ ...form, group_label: e.target.value })} /></label>
          <div><button className="a-btn">Ajouter</button></div>
        </form>
        <div style={{ marginTop: 14 }}>
          <button className="a-btn light sm" onClick={() => setShowBulk(!showBulk)}>Importer une liste</button>
        </div>
        {showBulk && (
          <div style={{ marginTop: 12 }}>
            <label className="field">Une invitation par ligne : <code>Nom;places;téléphone;groupe</code> (copier-coller depuis Excel fonctionne aussi)
              <textarea value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={"Famille Dupont;4;+33612345678;Famille\nMarie & Paul;2;;Amis"} style={{ minHeight: 140 }} />
            </label>
            <button className="a-btn sm" style={{ marginTop: 8 }} onClick={addBulk}>Importer</button>
          </div>
        )}
      </div>

      <div className="panel">
        <div className="spread" style={{ marginBottom: 12 }}>
          <div className="row">
            {(["all", "yes", "no", "pending"] as Status[]).map((s) => (
              <button key={s} className={`a-btn sm ${filter === s ? "" : "light"}`} onClick={() => setFilter(s)}>
                {{ all: "Tous", yes: "Présents", no: "Absents", pending: "En attente" }[s]}
              </button>
            ))}
            <input placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} style={{ padding: "6px 10px", border: "1px solid #d8d4cb", borderRadius: 8 }} />
          </div>
          <div className="row">
            <button className="a-btn light sm" onClick={copyShownLinks}>Copier les liens{shown.length !== guests.length ? ` (${shown.length})` : ""}</button>
            <button className="a-btn light sm" onClick={exportCsv}>Exporter (Excel/CSV)</button>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="table">
            <thead><tr><th>Invité</th><th>Code</th><th>Réponse</th><th>Détails</th><th></th></tr></thead>
            <tbody>
              {shown.map((g) => {
                const r = rsvps[g.id];
                if (editing?.id === g.id) {
                  return (
                    <tr key={g.id}>
                      <td colSpan={5}>
                        <div className="fields">
                          <label className="field">Nom<input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></label>
                          <label className="field">Places<input type="number" min={1} max={20} value={editing.max_seats} onChange={(e) => setEditing({ ...editing, max_seats: Number(e.target.value) })} /></label>
                          <label className="field">Téléphone<input value={editing.phone || ""} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></label>
                          <label className="field">Groupe<input value={editing.group_label || ""} onChange={(e) => setEditing({ ...editing, group_label: e.target.value })} /></label>
                          <label className="field full">Notes internes<input value={editing.notes || ""} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} /></label>
                        </div>
                        <div className="row" style={{ marginTop: 10 }}>
                          <button className="a-btn sm" onClick={saveEdit}>Enregistrer</button>
                          <button className="a-btn light sm" onClick={() => setEditing(null)}>Annuler</button>
                        </div>
                      </td>
                    </tr>
                  );
                }
                return (
                  <tr key={g.id}>
                    <td><strong>{g.name}</strong><div className="hint">{[g.group_label, `${g.max_seats} place${g.max_seats > 1 ? "s" : ""}`, g.phone].filter(Boolean).join(" · ")}</div></td>
                    <td><code>{g.code}</code></td>
                    <td>{r ? <span className={`pill ${r.attending ? "green" : "red"}`}>{r.attending ? `Oui · ${r.seats}` : "Non"}</span> : <span className="pill amber">En attente</span>}</td>
                    <td className="hint" style={{ maxWidth: 280 }}>
                      {r?.attendee_names && <div>{r.attendee_names}</div>}
                      {r?.menu_choice && <div>Menu : {r.menu_choice}</div>}
                      {r?.dietary && <div>Allergies : {r.dietary}</div>}
                      {r?.message && <div>« {r.message} »</div>}
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <button className="a-btn light sm" onClick={() => copyText(link(g), "Lien copié")}>Copier le lien</button>{" "}
                      <button className="a-btn light sm" onClick={() => copyText(g.code, "Code copié")}>Copier le code</button>{" "}
                      <a className="a-btn light sm" href={waLink(g)} target="_blank" rel="noreferrer">WhatsApp</a>{" "}
                      <button className="a-btn light sm" onClick={() => setEditing(g)}>Modifier</button>{" "}
                      <button className="a-btn danger sm" onClick={() => remove(g)}>×</button>
                    </td>
                  </tr>
                );
              })}
              {shown.length === 0 && <tr><td colSpan={5} className="hint">Aucun invité.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
