"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function Guestbook({ slug }: { slug: string }) {
  const [author, setAuthor] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const { error } = await supabaseBrowser().rpc("sign_guestbook", { p_slug: slug, p_author: author, p_message: message });
    if (error) { setErr(error.message); setState("error"); return; }
    // Alerte aux mariés : best-effort, ne bloque jamais l'enregistrement du message.
    try {
      await fetch("/api/guestbook-notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, author, message }),
      });
    } catch { /* non critique */ }
    setState("done"); setAuthor(""); setMessage("");
  }

  if (state === "done") return <div className="notice ok">Merci pour votre message ! Il apparaîtra après validation par les mariés.</div>;

  return (
    <form className="form" onSubmit={submit}>
      <label>Votre nom<input required value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={80} /></label>
      <label>Votre message<textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={1000} /></label>
      {state === "error" && <div className="notice err">{err}</div>}
      <div><button className="btn" disabled={state === "sending"}>{state === "sending" ? "Envoi…" : "Laisser un message"}</button></div>
    </form>
  );
}
