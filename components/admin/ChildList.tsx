"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { isoToLocalInput, localInputToIso } from "@/lib/dates";
import type { Color } from "@/lib/types";

export type FieldDef = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "datetime" | "url" | "colors";
  placeholder?: string;
  full?: boolean;
  required?: boolean;
};

type Row = Record<string, unknown> & { id: string; position: number };

export default function ChildList({
  table, weddingId, fields, titleKey, addLabel, tz, notify, emptyText,
}: {
  table: string; weddingId: string; fields: FieldDef[]; titleKey: string; addLabel: string; tz: string;
  notify: (m: string) => void; emptyText?: string;
}) {
  const sb = supabaseBrowser();
  const [rows, setRows] = useState<Row[]>([]);
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  async function load() {
    const { data } = await sb.from(table).select("*").eq("wedding_id", weddingId).order("position");
    setRows((data || []) as Row[]);
    setLoading(false);
  }
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [table, weddingId]);

  function set(id: string, key: string, value: unknown) {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
    setDirty((d) => ({ ...d, [id]: true }));
  }

  async function add() {
    const base: Record<string, unknown> = { wedding_id: weddingId, position: (rows.at(-1)?.position ?? 0) + 1 };
    for (const f of fields) if (f.required) base[f.key] = f.type === "colors" ? [] : "Nouveau";
    const { data, error } = await sb.from(table).insert(base).select("*").single();
    if (error) return notify(error.message);
    setRows((rs) => [...rs, data as Row]);
  }

  async function save(r: Row) {
    const patch: Record<string, unknown> = {};
    for (const f of fields) patch[f.key] = r[f.key] === "" && !f.required ? null : r[f.key];
    const { error } = await sb.from(table).update(patch).eq("id", r.id);
    if (error) return notify(error.message);
    setDirty((d) => ({ ...d, [r.id]: false }));
    notify("Enregistré");
  }

  async function remove(r: Row) {
    if (!confirm(`Supprimer « ${String(r[titleKey] || "cet élément")} » ?`)) return;
    const { error } = await sb.from(table).delete().eq("id", r.id);
    if (error) return notify(error.message);
    setRows((rs) => rs.filter((x) => x.id !== r.id));
  }

  async function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= rows.length) return;
    const a = rows[i], b = rows[j];
    const next = [...rows];
    next[i] = { ...b, position: a.position };
    next[j] = { ...a, position: b.position };
    if (a.position === b.position) { next[i].position = i; next[j].position = j; }
    setRows(next);
    await Promise.all([
      sb.from(table).update({ position: next[i].position }).eq("id", next[i].id),
      sb.from(table).update({ position: next[j].position }).eq("id", next[j].id),
    ]);
  }

  if (loading) return <p className="hint">Chargement…</p>;

  return (
    <div>
      {rows.length === 0 && <p className="hint">{emptyText || "Aucun élément pour l'instant."}</p>}
      {rows.map((r, i) => (
        <div className="item" key={r.id}>
          <div className="spread" style={{ marginBottom: 10 }}>
            <strong>{String(r[titleKey] || "Sans titre")}</strong>
            <div className="row">
              <button className="a-btn light sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Monter">↑</button>
              <button className="a-btn light sm" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="Descendre">↓</button>
              <button className="a-btn danger sm" onClick={() => remove(r)}>Supprimer</button>
            </div>
          </div>
          <div className="fields">
            {fields.map((f) => { const Tag = f.type === "colors" ? "div" : "label"; return (
              <Tag key={f.key} className={`field ${f.full || f.type === "textarea" || f.type === "colors" ? "full" : ""}`}>
                {f.label}
                {f.type === "textarea" ? (
                  <textarea value={String(r[f.key] ?? "")} placeholder={f.placeholder} onChange={(e) => set(r.id, f.key, e.target.value)} />
                ) : f.type === "datetime" ? (
                  <input type="datetime-local" value={isoToLocalInput((r[f.key] as string) || null, tz)} onChange={(e) => set(r.id, f.key, localInputToIso(e.target.value, tz))} />
                ) : f.type === "colors" ? (
                  <Colors value={(r[f.key] as Color[]) || []} onChange={(v) => set(r.id, f.key, v)} />
                ) : (
                  <input type={f.type === "url" ? "url" : "text"} value={String(r[f.key] ?? "")} placeholder={f.placeholder} onChange={(e) => set(r.id, f.key, e.target.value)} />
                )}
              </Tag>
            ); })}
          </div>
          <div style={{ marginTop: 12 }}>
            <button className="a-btn sm" disabled={!dirty[r.id]} onClick={() => save(r)}>{dirty[r.id] ? "Enregistrer" : "Enregistré"}</button>
          </div>
        </div>
      ))}
      <button className="a-btn light" onClick={add}>+ {addLabel}</button>
    </div>
  );
}

export function Colors({ value, onChange }: { value: Color[]; onChange: (v: Color[]) => void }) {
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {value.map((c, i) => (
        <div className="row" key={i}>
          <input type="color" value={c.hex} style={{ width: 56 }} onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))} />
          <input value={c.name} placeholder="Nom de la couleur" style={{ flex: 1 }} onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
          <button type="button" className="a-btn danger sm" onClick={() => onChange(value.filter((_, j) => j !== i))}>×</button>
        </div>
      ))}
      <div><button type="button" className="a-btn light sm" onClick={() => onChange([...value, { name: "", hex: "#C9A45C" }])}>+ Couleur</button></div>
    </div>
  );
}
