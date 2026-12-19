"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { CONCEPTS } from "@/lib/types";

function slugify(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function NewWedding() {
  const [open, setOpen] = useState(false);
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");
  const [slug, setSlug] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const auto = slugify(`${p1}-et-${p2}`);

  if (!open) return <button className="a-btn" onClick={() => setOpen(true)}>+ Nouveau mariage</button>;

  return (
    <form className="panel" style={{ width: "100%", maxWidth: 520 }} onSubmit={async (e) => {
      e.preventDefault();
      setBusy(true); setErr("");
      const s = slug || auto;
      const { data, error } = await supabaseBrowser().from("weddings")
        .insert({ partner1: p1, partner2: p2, slug: s, concept: "cinema", theme: CONCEPTS[0].theme })
        .select("id").single();
      setBusy(false);
      if (error) { setErr(error.code === "23505" ? "Cette adresse est déjà prise." : error.message); return; }
      window.location.href = `/admin/${data.id}`;
    }}>
      <h2>Nouveau mariage</h2>
      <div className="fields">
        <label className="field">Prénom 1<input required value={p1} onChange={(e) => setP1(e.target.value)} /></label>
        <label className="field">Prénom 2<input required value={p2} onChange={(e) => setP2(e.target.value)} /></label>
        <label className="field full">Adresse du site
          <input value={slug} placeholder={auto || "prenom-et-prenom"} onChange={(e) => setSlug(slugify(e.target.value))} />
          <span className="hint">/{slug || auto}</span>
        </label>
      </div>
      {err && <p className="err">{err}</p>}
      <div className="row" style={{ marginTop: 14 }}>
        <button className="a-btn" disabled={busy}>Créer</button>
        <button type="button" className="a-btn light" onClick={() => setOpen(false)}>Annuler</button>
      </div>
    </form>
  );
}
