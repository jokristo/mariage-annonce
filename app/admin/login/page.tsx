"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function Login() {
  const sb = supabaseBrowser();
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(""); setMsg("");
    if (mode === "login") {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) setErr(error.message === "Invalid login credentials" ? "Email ou mot de passe incorrect." : error.message);
      else window.location.href = "/admin";
    } else if (mode === "signup") {
      const { error } = await sb.auth.signUp({
        email, password,
        options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/admin` },
      });
      if (error) setErr(error.message);
      else setMsg("Compte créé. Vérifiez votre boîte mail pour confirmer votre adresse, puis connectez-vous.");
    } else {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/admin/account` });
      if (error) setErr(error.message);
      else setMsg("Si un compte existe, un lien de réinitialisation a été envoyé.");
    }
    setBusy(false);
  }

  return (
    <div className="admin">
      <div className="login">
        <div className="panel">
          <h1 style={{ fontSize: 26 }}>{mode === "login" ? "Connexion" : mode === "signup" ? "Créer un compte" : "Mot de passe oublié"}</h1>
          <p className="hint" style={{ marginTop: 0 }}>Espace réservé aux mariés et aux organisateurs.</p>
          <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
            {mode === "signup" && (
              <label className="field">Nom complet<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
            )}
            <label className="field">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
            {mode !== "reset" && (
              <label className="field">Mot de passe<input type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
            )}
            {err && <div className="err">{err}</div>}
            {msg && <div className="hint" style={{ color: "#126B3A" }}>{msg}</div>}
            <button className="a-btn" disabled={busy} style={{ justifyContent: "center" }}>
              {busy ? "…" : mode === "login" ? "Se connecter" : mode === "signup" ? "Créer mon compte" : "Envoyer le lien"}
            </button>
          </form>
          <div className="row" style={{ marginTop: 16, justifyContent: "space-between", fontSize: 13 }}>
            {mode !== "login" && <a href="#" onClick={(e) => { e.preventDefault(); setMode("login"); }}>Se connecter</a>}
            {mode !== "signup" && <a href="#" onClick={(e) => { e.preventDefault(); setMode("signup"); }}>Créer un compte</a>}
            {mode !== "reset" && <a href="#" onClick={(e) => { e.preventDefault(); setMode("reset"); }}>Mot de passe oublié</a>}
          </div>
        </div>
      </div>
    </div>
  );
}
