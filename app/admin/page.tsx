import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import TopBar from "@/components/admin/TopBar";
import NewWedding from "@/components/admin/NewWedding";
import { fmtDate, initials } from "@/lib/format";
import type { Wedding } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: isSuper } = await sb.rpc("is_super_admin");

  let weddings: Wedding[] = [];
  if (isSuper) {
    const { data } = await sb.from("weddings").select("*").order("wedding_date", { ascending: true, nullsFirst: false });
    weddings = (data || []) as Wedding[];
  } else {
    const { data: m } = await sb.from("wedding_members").select("wedding_id").eq("user_id", user.id);
    const ids = (m || []).map((x: { wedding_id: string }) => x.wedding_id);
    if (ids.length) {
      const { data } = await sb.from("weddings").select("*").in("id", ids);
      weddings = (data || []) as Wedding[];
    }
  }
  if (!isSuper && weddings.length === 1) redirect(`/admin/${weddings[0].id}`);

  return (
    <div className="admin">
      <TopBar email={user.email} isSuper={!!isSuper} />
      <div className="admin-main">
        <div className="spread" style={{ marginBottom: 22 }}>
          <div>
            <h1>Mariages</h1>
            <p className="hint" style={{ margin: 0 }}>{isSuper ? "Tous les mariages de la plateforme." : "Les mariages auxquels vous avez accès."}</p>
          </div>
          {isSuper && <NewWedding />}
        </div>
        {weddings.length === 0 && (
          <div className="panel">
            {isSuper
              ? "Aucun mariage pour l'instant. Créez le premier avec le bouton ci-dessus."
              : "Votre compte n'est rattaché à aucun mariage pour l'instant. Demandez à l'administrateur de vous ajouter avec cette adresse email."}
          </div>
        )}
        {weddings.map((w) => (
          <a key={w.id} href={`/admin/${w.id}`} className="wed-card">
            <span className="av" style={{ background: w.theme?.primary || "#18181B" }}>{initials(w.partner1, w.partner2)}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="nm">{w.partner1 || "?"} &amp; {w.partner2 || "?"}</div>
              <div className="sub">/{w.slug} · {w.wedding_date ? fmtDate(w.wedding_date, w.timezone) : "date à définir"}</div>
            </div>
            <span className={`pill ${w.status === "published" ? "green" : "amber"}`}>{w.status === "published" ? "Publié" : "Brouillon"}</span>
            <span className="chev" aria-hidden="true">→</span>
          </a>
        ))}
      </div>
    </div>
  );
}
