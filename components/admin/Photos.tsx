"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { uploadFile } from "@/lib/upload";
import type { Photo } from "@/lib/types";

export default function Photos({ weddingId, notify }: { weddingId: string; notify: (m: string) => void }) {
  const sb = supabaseBrowser();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [busy, setBusy] = useState("");

  async function load() {
    const { data } = await sb.from("photos").select("*").eq("wedding_id", weddingId).order("position");
    setPhotos((data || []) as Photo[]);
  }
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [weddingId]);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    let pos = (photos.at(-1)?.position ?? 0) + 1;
    const list = Array.from(files);
    for (let i = 0; i < list.length; i++) {
      setBusy(`Envoi ${i + 1}/${list.length}…`);
      try {
        const url = await uploadFile(list[i], weddingId);
        await sb.from("photos").insert({ wedding_id: weddingId, url, position: pos++ });
      } catch (e) {
        notify((e as Error).message);
        break;
      }
    }
    setBusy("");
    load();
  }

  return (
    <div className="panel">
      <div className="spread" style={{ marginBottom: 14 }}>
        <h2 style={{ margin: 0 }}>Galerie photo</h2>
        <label className="a-btn" style={{ cursor: "pointer" }}>
          {busy || "+ Ajouter des photos"}
          <input type="file" accept="image/*" multiple hidden disabled={!!busy} onChange={(e) => onFiles(e.target.files)} />
        </label>
      </div>
      <p className="hint">Les photos sont automatiquement réduites avant l&apos;envoi pour charger vite, même en 3G.</p>
      <div className="thumbs">
        {photos.map((p) => (
          <div className="t" key={p.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt="" />
            <div style={{ padding: 8, display: "grid", gap: 6 }}>
              <input defaultValue={p.caption || ""} placeholder="Légende" style={{ padding: 6, border: "1px solid #ddd", borderRadius: 6, fontSize: 12 }}
                onBlur={async (e) => { if (e.target.value !== (p.caption || "")) { await sb.from("photos").update({ caption: e.target.value || null }).eq("id", p.id); notify("Légende enregistrée"); } }} />
              <button className="a-btn danger sm" onClick={async () => { if (confirm("Retirer cette photo ?")) { await sb.from("photos").delete().eq("id", p.id); load(); } }}>Retirer</button>
            </div>
          </div>
        ))}
      </div>
      {photos.length === 0 && <p className="hint">Aucune photo pour l&apos;instant.</p>}
    </div>
  );
}
