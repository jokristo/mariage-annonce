"use client";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function TopBar({ email, isSuper }: { email?: string; isSuper?: boolean }) {
  return (
    <div className="admin-top">
      <a href="/admin" className="admin-brand">Nos Noces <span className="hint" style={{ fontFamily: "Inter" }}>admin</span></a>
      <div className="row" style={{ fontSize: 13 }}>
        {isSuper && <span className="pill amber">Super-admin</span>}
        <a href="/admin/account" className="hint">{email}</a>
        <button className="a-btn light sm" onClick={async () => { await supabaseBrowser().auth.signOut(); window.location.href = "/admin/login"; }}>
          Déconnexion
        </button>
      </div>
    </div>
  );
}
