import { notFound, redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import TopBar from "@/components/admin/TopBar";
import Editor from "@/components/admin/Editor";
import type { Wedding } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditWedding({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/admin/login");
  const [{ data: isSuper }, { data: canManage }] = await Promise.all([
    sb.rpc("is_super_admin"),
    sb.rpc("can_manage", { wid: id }),
  ]);
  if (!canManage) notFound();
  const { data } = await sb.from("weddings").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <div className="admin">
      <TopBar email={user.email} isSuper={!!isSuper} />
      <Editor initial={data as Wedding} isSuper={!!isSuper} />
    </div>
  );
}
