import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { fmtDate } from "@/lib/format";
import { rsvpAlertEmail, rsvpConfirmationEmail, sendEmail } from "@/lib/email";
import type { Theme } from "@/lib/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Invitation = {
  name: string;
  rsvp: null | {
    attending: boolean; seats: number; event_ids: string[];
    menu_choice: string | null; dietary: string | null; message: string | null;
  };
};

// Appelée après chaque réponse RSVP. Deux envois best-effort, indépendants :
//  - confirmation à l'invité, s'il a laissé son email ;
//  - alerte aux mariés, si le mariage a une adresse de notification.
// Le contenu est reconstruit côté serveur à partir de la base ; le client ne fournit
// que le slug, le code et l'email de l'invité.
export async function POST(req: Request) {
  let body: { slug?: string; code?: string; email?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ sent: false, error: "Requête invalide" }, { status: 400 });
  }
  const slug = (body.slug || "").trim();
  const code = (body.code || "").trim();
  const guestEmail = (body.email || "").trim();

  if (!slug || !code) return NextResponse.json({ sent: false, error: "Paramètres manquants" }, { status: 400 });

  const sb = await supabaseServer();

  const { data: w } = await sb
    .from("weddings")
    .select("id, partner1, partner2, wedding_date, timezone, theme, slug, notify_email")
    .eq("slug", slug)
    .maybeSingle();
  if (!w) return NextResponse.json({ sent: false, error: "Mariage introuvable" }, { status: 404 });

  // Relecture de l'invitation + réponse via le RPC public (contenu de confiance).
  const { data: invData } = await sb.rpc("get_invitation", { p_slug: slug, p_code: code });
  const inv = invData as Invitation | null;
  if (!inv || !inv.rsvp) return NextResponse.json({ sent: false, error: "Aucune réponse à confirmer" }, { status: 404 });

  const r = inv.rsvp;
  let eventNames: string[] = [];
  if (r.attending && r.event_ids?.length) {
    const { data: evs } = await sb.from("events").select("id, name").eq("wedding_id", w.id);
    const byId = new Map((evs || []).map((e: { id: string; name: string }) => [e.id, e.name]));
    eventNames = r.event_ids.map((id) => byId.get(id)).filter((n): n is string => !!n);
  }

  const theme = (w.theme || {}) as Partial<Theme>;
  const accent = theme.accent || "#B08D57";
  const origin = new URL(req.url).origin;
  const weddingDateLabel = w.wedding_date ? fmtDate(w.wedding_date, w.timezone || "Europe/Paris") : "";

  // 1) Confirmation à l'invité
  let sent = false;
  if (guestEmail && EMAIL_RE.test(guestEmail)) {
    const mail = rsvpConfirmationEmail({
      partner1: w.partner1, partner2: w.partner2, guestName: inv.name,
      attending: r.attending, seats: r.seats, weddingDateLabel, eventNames,
      menu: r.menu_choice, dietary: r.dietary, message: r.message,
      siteUrl: `${origin}/${w.slug}`, accent,
    });
    sent = await sendEmail({ to: guestEmail, subject: mail.subject, html: mail.html, text: mail.text });
  }

  // 2) Alerte aux mariés (adresses séparées par des virgules)
  let alerted = false;
  const notifyRaw: string = w.notify_email || "";
  const recipients = notifyRaw.split(",").map((s: string) => s.trim()).filter((s: string) => EMAIL_RE.test(s));
  if (recipients.length) {
    const mail = rsvpAlertEmail({
      partner1: w.partner1, partner2: w.partner2, guestName: inv.name,
      attending: r.attending, seats: r.seats, eventNames,
      menu: r.menu_choice, dietary: r.dietary, message: r.message,
      adminUrl: `${origin}/admin/${w.id}`, accent,
    });
    alerted = await sendEmail({ to: recipients.join(", "), subject: mail.subject, html: mail.html, text: mail.text, replyTo: guestEmail || undefined });
  }

  return NextResponse.json({ sent, alerted });
}
