"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import TopBar from "@/components/admin/TopBar";

export default function Account() {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  return (
    <div className="admin">
      <TopBar />
      <div className="admin-main" style={{ maxWidth: 480 }}>
        <div className="panel">
          <h1 style={{ fontSize: 24 }}>Changer le mot de passe</h1>
          <form style={{ display: "grid", gap: 12 }} onSubmit={async (e) => {
            e.preventDefault();
            const { error } = await supabaseBrowser().auth.updateUser({ password: pw });
            setMsg(error ? error.message : "Mot de passe mis à jour.");
            setPw("");
          }}>
            <label className="field">Nouveau mot de passe<input type="password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} /></label>
            <button className="a-btn">Enregistrer</button>
            {msg && <div className="hint">{msg}</div>}
          </form>
        </div>
      </div>
    </div>
  );
}
